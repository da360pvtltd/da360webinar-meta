/**
 * Google Apps Script — Landing Page Lead Capture + Razorpay Payment Sync
 *
 * Behavior:
 * 1. Form submission captures ALL form details + IST timestamp + IP + UTMs + FBCLID/GCLID +
 *    device/page metadata into a SINGLE row marked "Unpaid".
 *    - Re-submitting the form updates the existing "Unpaid" row in place (no duplicate rows).
 *    - If the person is already "Paid", re-submitting never downgrades "Paid" to "Unpaid".
 * 2. Razorpay confirmation updates that SAME row from "Unpaid" -> "Paid" (matching by Lead ID,
 *    normalized 10-digit Phone, or lowercase Email) and fills Payment ID, Order ID, Amount (INR),
 *    Method, and Paid At (IST).
 *    - Idempotent on Payment ID & Razorpay Event ID (webhook retries never create duplicates).
 *    - If someone pays directly on Razorpay without a matching form row, appends 1 "Paid" row
 *      so no paying attendee is lost.
 *
 * Setup (Project Settings -> Script Properties):
 * - INTERNAL_SHARED_SECRET : Required. Must match your Cloudflare Worker's INTERNAL_SHARED_SECRET
 *                            (or the ?token=... query param if calling Apps Script directly).
 * - SHEET_NAME             : Optional. Defaults to "Leads".
 * - SPREADSHEET_ID         : Optional. Needed only for standalone scripts not bound to a Sheet.
 * - EXPECTED_AMOUNT_INR    : Optional. E.g. "79" to ignore payments for other products/amounts.
 * - RAZORPAY_KEY_ID        : Optional. Only if pointing Razorpay directly to Apps Script (enables
 *                            server-to-server verification against Razorpay Payments API).
 * - RAZORPAY_KEY_SECRET    : Optional. Pair with RAZORPAY_KEY_ID for direct webhook verification.
 */

const DEFAULT_SHEET_NAME = "Leads";
const DEFAULT_EXPECTED_AMOUNT_INR = 79;
const DEFAULT_ALLOWED_PAGE_IDS = ["pl_U4iGtO2TDSuCEZ"];
const TIMEZONE = "Asia/Kolkata";
const LOCK_TIMEOUT_MS = 15000;

const SUPPORTED_PAID_EVENTS = {
  "payment_link.paid": true,
  "payment.captured": true,
  "order.paid": true,
};

const HEADERS = [
  "Lead ID",
  "Submitted At (IST)",
  "Payment Status",
  "Name",
  "Email",
  "Phone",
  "Amount (INR)",
  "Currency",
  "Payment Method",
  "Payment ID",
  "Order ID",
  "Payment Link / Page ID",
  "Paid At (IST)",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "UTM Term",
  "UTM Content",
  "FBCLID",
  "GCLID",
  "IP Address",
  "Device Type",
  "Page URL",
  "Referrer",
  "User Agent",
  "Workshop",
  "Razorpay Event",
  "Razorpay Event ID",
  "Updated At (IST)",
  "Notes",
];

const TEXT_FORMAT_HEADERS = [
  "Lead ID",
  "Phone",
  "Payment ID",
  "Order ID",
  "Payment Link / Page ID",
  "FBCLID",
  "GCLID",
  "IP Address",
  "Razorpay Event ID",
];

/**
 * Run this once from the Apps Script Editor to initialize headers, formatting,
 * and Paid (green) / Unpaid (red) conditional styling on the sheet.
 */
function setupSheet() {
  const ctx = getSheetContext_();
  applySheetFormatting_(ctx.sheet, ctx.colMap);
  Logger.log("Sheet initialized: %s (%s columns)", ctx.sheet.getName(), ctx.totalCols);
}

/**
 * Health check endpoint (GET) so opening the Web App URL verifies deployment.
 */
function doGet() {
  return jsonResponse_({
    success: true,
    status: "ok",
    service: "workshop-leads-razorpay-sync",
    timestamp_ist: formatIst_(new Date()),
  });
}

/**
 * Main POST handler for:
 * 1. Landing page form submissions (application/x-www-form-urlencoded or JSON)
 * 2. Verified Razorpay events forwarded by Cloudflare Worker (/api/payments-webinar/webhook)
 * 3. Direct Razorpay webhooks (with ?token=INTERNAL_SHARED_SECRET)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(LOCK_TIMEOUT_MS);
  } catch (lockErr) {
    return jsonResponse_({
      success: false,
      error: "Server busy, please retry",
    });
  }

  try {
    const req = parseRequest_(e);
    const data = req.data;

    if (data.action === "razorpay_event") {
      return handleWorkerRazorpayEvent_(data, req.queryToken);
    }

    if (data.entity === "event" && data.event && data.payload) {
      return handleDirectRazorpayWebhook_(data, req.queryToken);
    }

    return handleLeadSubmit_(data);
  } catch (err) {
    Logger.log("doPost error: %s", err && err.stack ? err.stack : String(err));
    return jsonResponse_({
      success: false,
      error: "Internal script error",
    });
  } finally {
    lock.releaseLock();
  }
}

/* ========================================================================== *
 * 1. LANDING PAGE FORM SUBMISSION (Always captures all details as Unpaid)
 * ========================================================================== */

function handleLeadSubmit_(data) {
  const name = cleanString_(data.name);
  const email = normalizeEmail_(data.email);
  const phone10 = normalizePhone_(data.phone || data.whatsapp);

  if (!name || (!email && !phone10)) {
    return jsonResponse_({
      success: false,
      error: "Name and valid email or phone are required",
    });
  }

  const ctx = getSheetContext_();
  const nowIst = formatIst_(new Date());
  const existing = findBestMatchingRow_(ctx, {
    leadId: cleanString_(data.lead_id),
    phone10: phone10,
    email: email,
    preferUnpaid: true,
  });

  const incomingFields = {
    "Name": name,
    "Email": email,
    "Phone": phone10,
    "UTM Source": cleanString_(data.utm_source),
    "UTM Medium": cleanString_(data.utm_medium),
    "UTM Campaign": cleanString_(data.utm_campaign),
    "UTM Term": cleanString_(data.utm_term),
    "UTM Content": cleanString_(data.utm_content),
    "FBCLID": cleanString_(data.fbclid),
    "GCLID": cleanString_(data.gclid),
    "IP Address": cleanString_(data.ip),
    "Device Type": cleanString_(data.device_type) || detectDeviceType_(data.userAgent),
    "Page URL": cleanString_(data.page_url),
    "Referrer": cleanString_(data.referrer),
    "User Agent": cleanString_(data.userAgent),
    "Workshop": cleanString_(data.workshop),
  };

  if (existing) {
    const row = existing.values.slice();
    const existingStatus = cleanString_(getCol_(row, ctx.colMap, "Payment Status"));
    const isAlreadyPaid = existingStatus.toLowerCase() === "paid";

    if (isAlreadyPaid) {
      // Never downgrade a Paid attendee back to Unpaid; only backfill any blank lead/tracking cells.
      Object.keys(incomingFields).forEach(function (header) {
        const currentVal = cleanString_(getCol_(row, ctx.colMap, header));
        if (!currentVal && incomingFields[header]) {
          setCol_(row, ctx.colMap, header, sanitizeCell_(incomingFields[header]));
        }
      });
      setCol_(row, ctx.colMap, "Updated At (IST)", nowIst);
      appendNote_(row, ctx.colMap, "Form re-submitted after payment");
    } else {
      // Still Unpaid: update in place so the lead appears only ONCE with all latest details.
      setCol_(row, ctx.colMap, "Payment Status", "Unpaid");
      setCol_(row, ctx.colMap, "Name", sanitizeCell_(name));
      if (email) setCol_(row, ctx.colMap, "Email", sanitizeCell_(email));
      if (phone10) setCol_(row, ctx.colMap, "Phone", sanitizeCell_(phone10));

      // Keep original first-touch UTMs/click IDs unless they were blank or new ones were provided.
      [
        "UTM Source",
        "UTM Medium",
        "UTM Campaign",
        "UTM Term",
        "UTM Content",
        "FBCLID",
        "GCLID",
        "IP Address",
        "Device Type",
        "Page URL",
        "Referrer",
        "User Agent",
        "Workshop",
      ].forEach(function (header) {
        if (incomingFields[header]) {
          setCol_(row, ctx.colMap, header, sanitizeCell_(incomingFields[header]));
        }
      });

      setCol_(row, ctx.colMap, "Updated At (IST)", nowIst);
      appendNote_(row, ctx.colMap, "Form re-submitted");
    }

    formatRowTextColumns_(ctx.sheet, ctx.colMap, existing.rowNumber);
    ctx.sheet.getRange(existing.rowNumber, 1, 1, ctx.totalCols).setValues([row]);

    return jsonResponse_({
      success: true,
      updated: true,
      lead_id: cleanString_(getCol_(row, ctx.colMap, "Lead ID")),
      payment_status: isAlreadyPaid ? "Paid" : "Unpaid",
    });
  }

  // Brand-new lead -> insert 1 row with Payment Status = "Unpaid"
  const leadId = generateLeadId_();
  const newRow = createEmptyRow_(ctx.totalCols);

  setCol_(newRow, ctx.colMap, "Lead ID", leadId);
  setCol_(newRow, ctx.colMap, "Submitted At (IST)", nowIst);
  setCol_(newRow, ctx.colMap, "Payment Status", "Unpaid");
  setCol_(newRow, ctx.colMap, "Updated At (IST)", nowIst);

  Object.keys(incomingFields).forEach(function (header) {
    if (incomingFields[header]) {
      setCol_(newRow, ctx.colMap, header, sanitizeCell_(incomingFields[header]));
    }
  });

  const nextRowNumber = ctx.sheet.getLastRow() + 1;
  formatRowTextColumns_(ctx.sheet, ctx.colMap, nextRowNumber);
  ctx.sheet.getRange(nextRowNumber, 1, 1, ctx.totalCols).setValues([newRow]);

  return jsonResponse_({
    success: true,
    created: true,
    lead_id: leadId,
    payment_status: "Unpaid",
  });
}

/* ========================================================================== *
 * 2. RAZORPAY PAYMENT CONFIRMATION (Worker-Verified & Direct Webhook Modes)
 * ========================================================================== */

function handleWorkerRazorpayEvent_(data, queryToken) {
  const config = getConfig_();
  const providedToken = cleanString_(data.token) || cleanString_(queryToken);

  if (!config.internalSecret || !secureEquals_(providedToken, config.internalSecret)) {
    return jsonResponse_({
      success: false,
      error: "Unauthorized webhook token",
    });
  }

  const event = cleanString_(data.event);
  if (!SUPPORTED_PAID_EVENTS[event]) {
    return jsonResponse_({
      success: true,
      ignored: true,
      event: event,
    });
  }

  const paymentId = cleanString_(data.payment_id);
  if (!paymentId) {
    return jsonResponse_({
      success: false,
      error: "Missing payment_id",
    });
  }

  return recordConfirmedPayment_({
    event: event,
    eventId: cleanString_(data.event_id) || event + ":" + paymentId,
    leadId: cleanString_(data.lead_id),
    paymentId: paymentId,
    orderId: cleanString_(data.order_id),
    paymentRefId: cleanString_(data.payment_ref_id),
    workshopPageVerified: data.workshop_page_verified === true || data.workshop_page_verified === "true",
    amountInr: paiseToRupees_(data.amount),
    currency: cleanString_(data.currency) || "INR",
    method: cleanString_(data.method),
    name: cleanString_(data.name),
    email: normalizeEmail_(data.email),
    phone10: normalizePhone_(data.contact || data.phone),
    workshop: cleanString_(data.workshop),
    paidAtIst: formatIst_(data.created_at),
  });
}

function handleDirectRazorpayWebhook_(body, queryToken) {
  const config = getConfig_();
  const providedToken = cleanString_(queryToken);

  if (!config.internalSecret || !secureEquals_(providedToken, config.internalSecret)) {
    return jsonResponse_({
      success: false,
      error: "Unauthorized direct webhook token",
    });
  }

  const event = cleanString_(body.event);
  if (!SUPPORTED_PAID_EVENTS[event]) {
    return jsonResponse_({
      success: true,
      ignored: true,
      event: event,
    });
  }

  const payload = body.payload || {};
  const payment = (payload.payment && payload.payment.entity) || {};
  const paymentLink = (payload.payment_link && payload.payment_link.entity) || {};
  const order = (payload.order && payload.order.entity) || {};

  const paymentId = cleanString_(payment.id);
  if (!paymentId) {
    return jsonResponse_({
      success: false,
      error: "Missing payment.id in Razorpay payload",
    });
  }

  // Optional cryptographic verification via Razorpay REST API when direct mode is used
  let verifiedPayment = payment;
  if (config.razorpayKeyId && config.razorpayKeySecret) {
    const apiCheck = fetchRazorpayPayment_(paymentId, config.razorpayKeyId, config.razorpayKeySecret);
    if (!apiCheck.ok) {
      return jsonResponse_({
        success: false,
        error: apiCheck.error || "Razorpay API verification failed",
      });
    }
    verifiedPayment = apiCheck.payment;
  }

  const paymentStatus = cleanString_(verifiedPayment.status);
  const isConfirmed =
    event === "payment_link.paid"
      ? paymentStatus === "captured" && cleanString_(paymentLink.status) === "paid"
      : event === "payment.captured"
        ? paymentStatus === "captured"
        : paymentStatus === "captured" || cleanString_(order.status) === "paid";

  if (!isConfirmed) {
    return jsonResponse_({
      success: true,
      ignored: true,
      reason: "payment_not_captured",
    });
  }

  const notes = mergeObjects_(order.notes, paymentLink.notes, verifiedPayment.notes);
  const linkCustomer = paymentLink.customer || {};

  const contact =
    cleanString_(verifiedPayment.contact) ||
    cleanString_(linkCustomer.contact) ||
    pickNote_(notes, ["phone", "whatsapp", "whatsapp_number", "mobile", "contact"]);

  const email =
    cleanString_(verifiedPayment.email) ||
    cleanString_(linkCustomer.email) ||
    pickNote_(notes, ["email", "email_address"]);

  const name =
    cleanString_(linkCustomer.name) ||
    pickNote_(notes, ["name", "full_name", "fullname", "customer_name"]);

  const amountPaise =
    verifiedPayment.amount !== undefined
      ? verifiedPayment.amount
      : order.amount_paid !== undefined
        ? order.amount_paid
        : paymentLink.amount_paid;

  const paymentRefId =
    cleanString_(paymentLink.id) ||
    cleanString_(verifiedPayment.payment_link_id) ||
    pickNote_(notes, ["payment_page_id", "page_id", "payment_link_id"]) ||
    cleanString_(verifiedPayment.invoice_id);

  const directSearchText = [
    paymentRefId,
    cleanString_(verifiedPayment.description),
    cleanString_(order.receipt),
    cleanString_(paymentLink.title),
  ].join(" ");

  return recordConfirmedPayment_({
    event: event,
    eventId: event + ":" + paymentId,
    leadId: pickNote_(notes, ["lead_id"]),
    paymentId: paymentId,
    orderId: cleanString_(verifiedPayment.order_id) || cleanString_(order.id),
    paymentRefId: paymentRefId,
    workshopPageVerified: isAllowedPageRef_(directSearchText, config.allowedPageIds),
    amountInr: paiseToRupees_(amountPaise),
    currency: cleanString_(verifiedPayment.currency) || cleanString_(order.currency) || "INR",
    method: cleanString_(verifiedPayment.method),
    name: name,
    email: normalizeEmail_(email),
    phone10: normalizePhone_(contact),
    workshop: "",
    paidAtIst: formatIst_(verifiedPayment.created_at || body.created_at),
  });
}

function recordConfirmedPayment_(paymentInfo) {
  const config = getConfig_();

  if (
    config.expectedAmountInr !== null &&
    config.expectedAmountInr > 0 &&
    paymentInfo.amountInr !== "" &&
    Number(paymentInfo.amountInr) !== config.expectedAmountInr
  ) {
    return jsonResponse_({
      success: true,
      ignored: true,
      reason: "amount_mismatch",
    });
  }

  // Reject payments explicitly carrying a DIFFERENT Razorpay Payment Page / Link ID
  const refIdsInPayload = extractPageIds_(paymentInfo.paymentRefId);
  if (
    config.allowedPageIds.length > 0 &&
    refIdsInPayload.length > 0 &&
    !isAllowedPageRef_(paymentInfo.paymentRefId, config.allowedPageIds)
  ) {
    return jsonResponse_({
      success: true,
      ignored: true,
      reason: "payment_page_mismatch",
    });
  }

  const ctx = getSheetContext_();
  const nowIst = formatIst_(new Date());

  // 1. Idempotency check: if this Payment ID or Event ID was already processed, do nothing.
  const duplicateRow = findDuplicatePaymentRow_(ctx, paymentInfo.paymentId, paymentInfo.eventId);
  if (duplicateRow) {
    return jsonResponse_({
      success: true,
      duplicate: true,
      matched: true,
      lead_id: cleanString_(getCol_(duplicateRow.values, ctx.colMap, "Lead ID")),
      payment_id: paymentInfo.paymentId,
      payment_status: "Paid",
    });
  }

  // 2. Find matching lead row (Lead ID -> normalized 10-digit Phone -> lowercase Email)
  const existing = findBestMatchingRow_(ctx, {
    leadId: paymentInfo.leadId,
    phone10: paymentInfo.phone10,
    email: paymentInfo.email,
    preferUnpaid: true,
  });

  if (existing) {
    const existingRow = existing.values.slice();
    const existingStatus = cleanString_(getCol_(existingRow, ctx.colMap, "Payment Status")).toLowerCase();
    const existingPaymentId = cleanString_(getCol_(existingRow, ctx.colMap, "Payment ID"));

    // Only update in place if the row is Unpaid (or Paid without a different payment_id).
    // If it already holds a different payment_id, append a new row below so the earlier receipt is never lost.
    if (existingStatus !== "paid" || !existingPaymentId) {
      setCol_(existingRow, ctx.colMap, "Payment Status", "Paid");
      setCol_(existingRow, ctx.colMap, "Amount (INR)", paymentInfo.amountInr);
      setCol_(existingRow, ctx.colMap, "Currency", sanitizeCell_(paymentInfo.currency));
      setCol_(existingRow, ctx.colMap, "Payment Method", sanitizeCell_(paymentInfo.method));
      setCol_(existingRow, ctx.colMap, "Payment ID", sanitizeCell_(paymentInfo.paymentId));
      setCol_(existingRow, ctx.colMap, "Order ID", sanitizeCell_(paymentInfo.orderId));
      setCol_(existingRow, ctx.colMap, "Payment Link / Page ID", sanitizeCell_(paymentInfo.paymentRefId));
      setCol_(existingRow, ctx.colMap, "Paid At (IST)", paymentInfo.paidAtIst);
      setCol_(existingRow, ctx.colMap, "Razorpay Event", sanitizeCell_(paymentInfo.event));
      setCol_(existingRow, ctx.colMap, "Razorpay Event ID", sanitizeCell_(paymentInfo.eventId));
      setCol_(existingRow, ctx.colMap, "Updated At (IST)", nowIst);

      // Backfill blank identity fields only — never overwrite form-captured values.
      if (!cleanString_(getCol_(existingRow, ctx.colMap, "Name")) && paymentInfo.name) {
        setCol_(existingRow, ctx.colMap, "Name", sanitizeCell_(paymentInfo.name));
      }
      if (!cleanString_(getCol_(existingRow, ctx.colMap, "Email")) && paymentInfo.email) {
        setCol_(existingRow, ctx.colMap, "Email", sanitizeCell_(paymentInfo.email));
      }
      if (!cleanString_(getCol_(existingRow, ctx.colMap, "Phone")) && paymentInfo.phone10) {
        setCol_(existingRow, ctx.colMap, "Phone", sanitizeCell_(paymentInfo.phone10));
      }
      if (!cleanString_(getCol_(existingRow, ctx.colMap, "Workshop")) && paymentInfo.workshop) {
        setCol_(existingRow, ctx.colMap, "Workshop", sanitizeCell_(paymentInfo.workshop));
      }

      formatRowTextColumns_(ctx.sheet, ctx.colMap, existing.rowNumber);
      ctx.sheet.getRange(existing.rowNumber, 1, 1, ctx.totalCols).setValues([existingRow]);

      return jsonResponse_({
        success: true,
        matched: true,
        lead_id: cleanString_(getCol_(existingRow, ctx.colMap, "Lead ID")),
        payment_id: paymentInfo.paymentId,
        payment_status: "Paid",
      });
    }
  }

  // 3. No matching unpaid lead found:
  //    ONLY append a direct Paid row if this payment is verified to belong to this workshop's
  //    Razorpay Payment Page (or ALLOW_UNMATCHED_PAYMENTS="true"). Otherwise ignore so unrelated
  //    payments on the shared Razorpay account never pollute this workshop sheet.
  const isVerifiedWorkshopPayment =
    paymentInfo.workshopPageVerified === true ||
    isAllowedPageRef_(paymentInfo.paymentRefId, config.allowedPageIds);

  if (!existing && !isVerifiedWorkshopPayment && !config.allowUnmatchedPayments) {
    return jsonResponse_({
      success: true,
      ignored: true,
      matched: false,
      payment_id: paymentInfo.paymentId,
      reason: "no_matching_workshop_lead",
    });
  }

  const leadId = generateLeadId_();
  const newRow = createEmptyRow_(ctx.totalCols);
  const note = existing
    ? "Repeat payment (existing Paid lead: " + cleanString_(getCol_(existing.values, ctx.colMap, "Lead ID")) + ")"
    : "Direct / Unmatched Razorpay Payment";

  setCol_(newRow, ctx.colMap, "Lead ID", leadId);
  setCol_(newRow, ctx.colMap, "Submitted At (IST)", paymentInfo.paidAtIst || nowIst);
  setCol_(newRow, ctx.colMap, "Payment Status", "Paid");
  setCol_(newRow, ctx.colMap, "Name", sanitizeCell_(paymentInfo.name));
  setCol_(newRow, ctx.colMap, "Email", sanitizeCell_(paymentInfo.email));
  setCol_(newRow, ctx.colMap, "Phone", sanitizeCell_(paymentInfo.phone10));
  setCol_(newRow, ctx.colMap, "Amount (INR)", paymentInfo.amountInr);
  setCol_(newRow, ctx.colMap, "Currency", sanitizeCell_(paymentInfo.currency));
  setCol_(newRow, ctx.colMap, "Payment Method", sanitizeCell_(paymentInfo.method));
  setCol_(newRow, ctx.colMap, "Payment ID", sanitizeCell_(paymentInfo.paymentId));
  setCol_(newRow, ctx.colMap, "Order ID", sanitizeCell_(paymentInfo.orderId));
  setCol_(newRow, ctx.colMap, "Payment Link / Page ID", sanitizeCell_(paymentInfo.paymentRefId));
  setCol_(newRow, ctx.colMap, "Paid At (IST)", paymentInfo.paidAtIst || nowIst);
  setCol_(newRow, ctx.colMap, "Workshop", sanitizeCell_(paymentInfo.workshop));
  setCol_(newRow, ctx.colMap, "Razorpay Event", sanitizeCell_(paymentInfo.event));
  setCol_(newRow, ctx.colMap, "Razorpay Event ID", sanitizeCell_(paymentInfo.eventId));
  setCol_(newRow, ctx.colMap, "Updated At (IST)", nowIst);
  setCol_(newRow, ctx.colMap, "Notes", note);

  const nextRowNumber = ctx.sheet.getLastRow() + 1;
  formatRowTextColumns_(ctx.sheet, ctx.colMap, nextRowNumber);
  ctx.sheet.getRange(nextRowNumber, 1, 1, ctx.totalCols).setValues([newRow]);

  return jsonResponse_({
    success: true,
    matched: false,
    created: true,
    lead_id: leadId,
    payment_id: paymentInfo.paymentId,
    payment_status: "Paid",
  });
}

/* ========================================================================== *
 * 3. SHEET INITIALIZATION, MATCHING & FORMATTING HELPERS
 * ========================================================================== */

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const expectedAmountRaw = cleanString_(props.getProperty("EXPECTED_AMOUNT_INR"));
  const expectedAmountNum =
    expectedAmountRaw !== "" ? Number(expectedAmountRaw) : DEFAULT_EXPECTED_AMOUNT_INR;

  const allowedPagesRaw = cleanString_(props.getProperty("ALLOWED_PAYMENT_PAGE_IDS"));
  let allowedPageIds = DEFAULT_ALLOWED_PAGE_IDS.slice();
  if (allowedPagesRaw === "*") {
    allowedPageIds = [];
  } else if (allowedPagesRaw) {
    allowedPageIds = allowedPagesRaw
      .split(",")
      .map(cleanString_)
      .filter(Boolean);
  }

  return {
    internalSecret: cleanString_(props.getProperty("INTERNAL_SHARED_SECRET")),
    sheetName: cleanString_(props.getProperty("SHEET_NAME")) || DEFAULT_SHEET_NAME,
    spreadsheetId: cleanString_(props.getProperty("SPREADSHEET_ID")),
    razorpayKeyId: cleanString_(props.getProperty("RAZORPAY_KEY_ID")),
    razorpayKeySecret: cleanString_(props.getProperty("RAZORPAY_KEY_SECRET")),
    expectedAmountInr:
      expectedAmountNum !== null && isFinite(expectedAmountNum) && expectedAmountNum > 0
        ? expectedAmountNum
        : null,
    allowedPageIds: allowedPageIds,
    allowUnmatchedPayments:
      cleanString_(props.getProperty("ALLOW_UNMATCHED_PAYMENTS")).toLowerCase() === "true",
  };
}

function extractPageIds_(text) {
  const str = cleanString_(text);
  if (!str) return [];
  const matches = str.match(/\b(?:plink|pl)_[A-Za-z0-9]+\b/g);
  return matches ? matches : [];
}

function isAllowedPageRef_(text, allowedPageIds) {
  const str = cleanString_(text);
  if (!str || !allowedPageIds || allowedPageIds.length === 0) return false;
  for (let i = 0; i < allowedPageIds.length; i++) {
    if (str.indexOf(allowedPageIds[i]) !== -1) return true;
  }
  return false;
}

function getSheetContext_() {
  const config = getConfig_();
  const ss = config.spreadsheetId
    ? SpreadsheetApp.openById(config.spreadsheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error("No active spreadsheet found. Bind this script to a Google Sheet or set SPREADSHEET_ID.");
  }

  let sheet = ss.getSheetByName(config.sheetName);
  let isBrandNew = false;

  if (!sheet) {
    sheet = ss.insertSheet(config.sheetName);
    isBrandNew = true;
  }

  let lastRow = sheet.getLastRow();
  let headerRow = [];

  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    headerRow = HEADERS.slice();
    lastRow = 1;
    isBrandNew = true;
  } else {
    const existingCols = Math.max(sheet.getLastColumn(), 1);
    headerRow = sheet.getRange(1, 1, 1, existingCols).getValues()[0].map(cleanString_);

    // Append any new headers not already present in row 1
    const missingHeaders = HEADERS.filter(function (h) {
      return headerRow.indexOf(h) === -1;
    });

    if (missingHeaders.length > 0) {
      sheet
        .getRange(1, headerRow.length + 1, 1, missingHeaders.length)
        .setValues([missingHeaders]);
      headerRow = headerRow.concat(missingHeaders);
    }
  }

  const colMap = {};
  headerRow.forEach(function (name, idx) {
    if (name) colMap[name] = idx;
  });

  if (isBrandNew) {
    applySheetFormatting_(sheet, colMap);
  }

  const totalCols = headerRow.length;
  const rows =
    lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, totalCols).getValues() : [];

  return {
    sheet: sheet,
    colMap: colMap,
    totalCols: totalCols,
    rows: rows,
  };
}

function applySheetFormatting_(sheet, colMap) {
  const totalCols = Math.max(sheet.getLastColumn(), HEADERS.length);
  const headerRange = sheet.getRange(1, 1, 1, totalCols);

  headerRange
    .setBackground("#111827")
    .setFontColor("#ffffff")
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), totalCols).createFilter();
  }

  const statusIdx = colMap["Payment Status"];
  if (statusIdx !== undefined) {
    const statusColRange = sheet.getRange(2, statusIdx + 1, Math.max(sheet.getMaxRows() - 1, 1), 1);
    const paidRule = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Paid")
      .setBackground("#dcfce7")
      .setFontColor("#166534")
      .setBold(true)
      .setRanges([statusColRange])
      .build();

    const unpaidRule = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Unpaid")
      .setBackground("#fee2e2")
      .setFontColor("#991b1b")
      .setBold(true)
      .setRanges([statusColRange])
      .build();

    sheet.setConditionalFormatRules([paidRule, unpaidRule]);
  }

  TEXT_FORMAT_HEADERS.forEach(function (header) {
    const idx = colMap[header];
    if (idx !== undefined) {
      sheet.getRange(2, idx + 1, Math.max(sheet.getMaxRows() - 1, 1), 1).setNumberFormat("@");
    }
  });
}

function formatRowTextColumns_(sheet, colMap, rowNumber) {
  TEXT_FORMAT_HEADERS.forEach(function (header) {
    const idx = colMap[header];
    if (idx !== undefined) {
      sheet.getRange(rowNumber, idx + 1).setNumberFormat("@");
    }
  });
}

function findDuplicatePaymentRow_(ctx, paymentId, eventId) {
  const rows = ctx.rows;
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    const rowPaymentId = cleanString_(getCol_(row, ctx.colMap, "Payment ID"));
    const rowEventId = cleanString_(getCol_(row, ctx.colMap, "Razorpay Event ID"));

    if ((paymentId && rowPaymentId === paymentId) || (eventId && rowEventId === eventId)) {
      return { rowNumber: i + 2, values: row };
    }
  }
  return null;
}

function findBestMatchingRow_(ctx, criteria) {
  const rows = ctx.rows;
  const leadId = criteria.leadId;
  const phone10 = criteria.phone10;
  const email = criteria.email;

  // Priority 1: Exact Lead ID match
  if (leadId) {
    for (let i = rows.length - 1; i >= 0; i--) {
      if (cleanString_(getCol_(rows[i], ctx.colMap, "Lead ID")) === leadId) {
        return { rowNumber: i + 2, values: rows[i] };
      }
    }
  }

  let unpaidPhoneMatch = null;
  let unpaidEmailMatch = null;
  let anyPhoneMatch = null;
  let anyEmailMatch = null;

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    const rowPhone10 = normalizePhone_(getCol_(row, ctx.colMap, "Phone"));
    const rowEmail = normalizeEmail_(getCol_(row, ctx.colMap, "Email"));
    const isPaid = cleanString_(getCol_(row, ctx.colMap, "Payment Status")).toLowerCase() === "paid";

    if (phone10 && rowPhone10 === phone10) {
      if (!anyPhoneMatch) anyPhoneMatch = { rowNumber: i + 2, values: row };
      if (!isPaid && !unpaidPhoneMatch) unpaidPhoneMatch = { rowNumber: i + 2, values: row };
    }

    if (email && rowEmail === email) {
      if (!anyEmailMatch) anyEmailMatch = { rowNumber: i + 2, values: row };
      if (!isPaid && !unpaidEmailMatch) unpaidEmailMatch = { rowNumber: i + 2, values: row };
    }
  }

  if (criteria.preferUnpaid) {
    return unpaidPhoneMatch || unpaidEmailMatch || anyPhoneMatch || anyEmailMatch;
  }
  return anyPhoneMatch || anyEmailMatch;
}

/* ========================================================================== *
 * 4. UTILITY & SECURITY HELPERS
 * ========================================================================== */

function parseRequest_(e) {
  const params = (e && e.parameter) || {};
  let data = {};

  if (e && e.postData && e.postData.contents) {
    const raw = String(e.postData.contents).trim();
    const contentType = String(e.postData.type || "").toLowerCase();

    if (contentType.indexOf("application/json") !== -1 || raw.charAt(0) === "{") {
      data = JSON.parse(raw);
    } else {
      data = Object.assign({}, params);
    }
  } else {
    data = Object.assign({}, params);
  }

  return {
    data: data,
    queryToken: cleanString_(params.token),
  };
}

function fetchRazorpayPayment_(paymentId, keyId, keySecret) {
  try {
    const url = "https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId);
    const authHeader = "Basic " + Utilities.base64Encode(keyId + ":" + keySecret);
    const res = UrlFetchApp.fetch(url, {
      method: "get",
      headers: { Authorization: authHeader },
      muteHttpExceptions: true,
    });

    if (res.getResponseCode() !== 200) {
      return { ok: false, error: "Razorpay API returned HTTP " + res.getResponseCode() };
    }

    const payment = JSON.parse(res.getContentText());
    return { ok: true, payment: payment };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function getCol_(row, colMap, header) {
  const idx = colMap[header];
  return idx === undefined ? "" : row[idx];
}

function setCol_(row, colMap, header, value) {
  const idx = colMap[header];
  if (idx !== undefined) {
    row[idx] = value === undefined || value === null ? "" : value;
  }
}

function appendNote_(row, colMap, noteText) {
  const existing = cleanString_(getCol_(row, colMap, "Notes"));
  if (!existing) {
    setCol_(row, colMap, "Notes", noteText);
  } else if (existing.indexOf(noteText) === -1) {
    setCol_(row, colMap, "Notes", existing + " | " + noteText);
  }
}

function createEmptyRow_(len) {
  const arr = [];
  for (let i = 0; i < len; i++) arr.push("");
  return arr;
}

function cleanString_(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function normalizeEmail_(value) {
  return cleanString_(value).toLowerCase();
}

function normalizePhone_(value) {
  const digits = cleanString_(value).replace(/\D/g, "");
  if (!digits) return "";
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function paiseToRupees_(amount) {
  const n = Number(amount);
  if (!isFinite(n) || n <= 0) return "";
  return Math.round(n) / 100;
}

function formatIst_(input) {
  let date;
  if (input instanceof Date) {
    date = input;
  } else if (typeof input === "number" && isFinite(input) && input > 0) {
    date = new Date(input < 1e12 ? input * 1000 : input);
  } else if (typeof input === "string" && input.trim()) {
    const asNum = Number(input.trim());
    if (isFinite(asNum) && asNum > 0) {
      date = new Date(asNum < 1e12 ? asNum * 1000 : asNum);
    } else {
      const parsed = new Date(input.trim());
      date = isNaN(parsed.getTime()) ? new Date() : parsed;
    }
  } else {
    date = new Date();
  }
  return Utilities.formatDate(date, TIMEZONE, "yyyy-MM-dd HH:mm:ss");
}

function generateLeadId_() {
  const datePart = Utilities.formatDate(new Date(), TIMEZONE, "yyyyMMdd");
  const randPart = Utilities.getUuid().replace(/-/g, "").slice(0, 6).toUpperCase();
  return "LD-" + datePart + "-" + randPart;
}

function detectDeviceType_(userAgent) {
  const ua = cleanString_(userAgent).toLowerCase();
  if (!ua) return "";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return "Tablet";
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return "Mobile";
  return "Desktop";
}

function sanitizeCell_(value) {
  const str = cleanString_(value);
  if (!str) return "";
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function secureEquals_(a, b) {
  if (!a || !b) return false;
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

function mergeObjects_() {
  const result = {};
  for (let i = 0; i < arguments.length; i++) {
    const obj = arguments[i];
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      Object.keys(obj).forEach(function (k) {
        if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") {
          result[k] = obj[k];
        }
      });
    }
  }
  return result;
}

function pickNote_(notes, keys) {
  if (!notes || typeof notes !== "object") return "";
  const lowerMap = {};
  Object.keys(notes).forEach(function (k) {
    lowerMap[k.toLowerCase()] = cleanString_(notes[k]);
  });
  for (let i = 0; i < keys.length; i++) {
    const val = lowerMap[keys[i].toLowerCase()];
    if (val) return val;
  }
  return "";
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/* ========================================================================== *
 * 5. BUILT-IN SELF-TEST (Run from Apps Script Editor after setting Secret)
 * ========================================================================== */

/**
 * Simulates:
 * 1. Form submit -> creates 1 "Unpaid" row with UTMs/IP/FBCLID
 * 2. Form re-submit -> updates SAME row (still 1 row, "Unpaid")
 * 3. Razorpay payment confirmation (+91 format phone) -> updates SAME row to "Paid"
 * 4. Duplicate webhook retry -> ignored safely (no duplicate row)
 */
function testFullFlow() {
  const secret = PropertiesService.getScriptProperties().getProperty("INTERNAL_SHARED_SECRET");
  if (!secret) {
    throw new Error("Set INTERNAL_SHARED_SECRET in Project Settings -> Script Properties first.");
  }

  const formRes = handleLeadSubmit_({
    name: "Test Priya Sharma",
    email: "test-priya@example.com",
    phone: "9876543210",
    utm_source: "meta",
    utm_medium: "paid_social",
    utm_campaign: "meta_ads_dec12",
    utm_term: "bangalore",
    utm_content: "video_v1",
    fbclid: "IwAR_test_fbclid_123",
    gclid: "",
    ip: "103.21.58.12",
    device_type: "Mobile",
    page_url: "https://example.com/?utm_source=meta&utm_campaign=meta_ads_dec12",
    referrer: "https://l.instagram.com/",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    workshop: "Meta Ads Workshop - 19 Dec 2026",
  });
  Logger.log("1. Form Submit: %s", formRes.getContent());

  const resubmitRes = handleLeadSubmit_({
    name: "Test Priya Sharma",
    email: "test-priya@example.com",
    phone: "9876543210",
    utm_source: "meta",
    ip: "103.21.58.12",
  });
  Logger.log("2. Form Re-submit: %s", resubmitRes.getContent());

  const payRes = handleWorkerRazorpayEvent_(
    {
      action: "razorpay_event",
      token: secret,
      event_id: "evt_test_001",
      event: "payment.captured",
      payment_id: "pay_test_001",
      order_id: "order_test_001",
      payment_ref_id: "pl_U4iGtO2TDSuCEZ",
      workshop_page_verified: true,
      amount: 7900,
      currency: "INR",
      method: "upi",
      name: "Test Priya Sharma",
      email: "test-priya@example.com",
      contact: "+919876543210",
      created_at: Math.floor(Date.now() / 1000),
    },
    "",
  );
  Logger.log("3. Razorpay Paid: %s", payRes.getContent());

  const retryRes = handleWorkerRazorpayEvent_(
    {
      action: "razorpay_event",
      token: secret,
      event_id: "evt_test_001",
      event: "payment.captured",
      payment_id: "pay_test_001",
      order_id: "order_test_001",
      amount: 7900,
      currency: "INR",
      method: "upi",
      email: "test-priya@example.com",
      contact: "+919876543210",
      created_at: Math.floor(Date.now() / 1000),
    },
    "",
  );
  Logger.log("4. Webhook Retry: %s", retryRes.getContent());
}

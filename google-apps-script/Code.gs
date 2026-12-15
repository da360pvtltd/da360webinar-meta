/**
 * Google Apps Script - Landing Page Lead Capture + Razorpay Payment Sync + WhatsApp Automation
 *
 * Behavior:
 * 1. Form submission captures ALL form details + IST timestamp + IP (+ City/Region/Country/Lat/Lon)
 *    + UTMs + FBCLID/GCLID + device/page metadata into a SINGLE row marked "Unpaid".
 *    - Re-submitting the form updates the existing "Unpaid" row in place (no duplicate rows).
 *    - If the person is already "Paid", re-submitting never downgrades "Paid" to "Unpaid".
 * 2. Razorpay confirmation updates that SAME row from "Unpaid" -> "Paid" (matching by Lead ID,
 *    normalized 10-digit Phone, or lowercase Email) and fills Payment ID, Order ID, Amount (INR),
 *    Method, and Paid At (IST).
 *    - Idempotent on Payment ID & Razorpay Event ID (webhook retries never create duplicates).
 *    - Only accepts INR 79 workshop payments (pl_U4iGtO2TDSuCEZ) and ignores unrelated
 *      unmatched payments on the shared Razorpay account.
 * 3. WhatsApp automation via SendMsg (https://media.sendmsg.in/mediasend):
 *    - Paid (`dec_paid`): Sent immediately when Razorpay confirms payment (and caught/retried
 *      by the 5-minute trigger `checkPaidAndSendWhatsApp` if a row is marked Paid manually or
 *      if an immediate attempt fails).
 *    - Unpaid (`dec_unpaid`): Sent once by the 5-minute trigger `checkPaidAndSendWhatsApp`
 *      after a 5-minute grace period (so people actively completing Razorpay checkout are not
 *      messaged prematurely).
 *    - Tracks Status, Sent At (IST), and HTTP Response per row and never double-sends once SENT.
 *
 * Setup (Project Settings -> Script Properties):
 * - INTERNAL_SHARED_SECRET   : Required. Must match Vercel's INTERNAL_SHARED_SECRET.
 * - WA_USERNAME              : Required for WhatsApp. Your SendMsg username.
 * - WA_PASSWORD              : Required for WhatsApp. Your SendMsg password.
 * - WA_PHONE_NUMBER_ID       : Optional. Defaults to "918861148636".
 * - WA_TEMPLATE_PAID         : Optional. Defaults to "dec_paid".
 * - WA_TEMPLATE_UNPAID       : Optional. Defaults to "dec_unpaid".
 * - WA_UNPAID_DELAY_MINUTES  : Optional. Defaults to "5" (set "0" to send on next trigger run).
 * - SHEET_NAME               : Optional. Defaults to "Leads".
 * - SPREADSHEET_ID           : Optional. Needed only for standalone scripts not bound to a Sheet.
 * - EXPECTED_AMOUNT_INR      : Optional. Defaults to 79 (set "0" to disable).
 * - ALLOWED_PAYMENT_PAGE_IDS : Optional. Defaults to "pl_U4iGtO2TDSuCEZ" (comma-separated, or "*").
 * - ALLOW_UNMATCHED_PAYMENTS : Optional. Defaults to "false" (set "true" to append unmatched rows).
 * - RAZORPAY_KEY_ID          : Optional. Only for direct-to-Apps-Script webhook mode.
 * - RAZORPAY_KEY_SECRET      : Optional. Pair with RAZORPAY_KEY_ID for direct webhook mode.
 *
 * One-time Setup (Apps Script Editor -> Run):
 * 1. Run `setupSheet` once to initialize headers, filters, and color formatting.
 * 2. Run `createTimeTrigger` once to schedule `checkPaidAndSendWhatsApp` every 5 minutes.
 */

const DEFAULT_SHEET_NAME = "Leads";
const DEFAULT_EXPECTED_AMOUNT_INR = 79;
const DEFAULT_ALLOWED_PAGE_IDS = ["pl_U4iGtO2TDSuCEZ"];
const TIMEZONE = "Asia/Kolkata";
const LOCK_TIMEOUT_MS = 15000;

// WhatsApp (SendMsg) defaults
const DEFAULT_WA_API_URL = "https://media.sendmsg.in/mediasend";
const DEFAULT_WA_PHONE_NUMBER_ID = "918861148636";
const DEFAULT_WA_TEMPLATE_PAID = "dec_paid";
const DEFAULT_WA_TEMPLATE_UNPAID = "dec_unpaid";
const DEFAULT_WA_UNPAID_DELAY_MINUTES = 5;
const MAX_WA_SEND_ATTEMPTS = 3;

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
  "City",
  "Region",
  "Country",
  "IP Timezone",
  "Latitude",
  "Longitude",
  "WA Unpaid Status",
  "WA Unpaid Sent At (IST)",
  "WA Unpaid Response",
  "WA Paid Status",
  "WA Paid Sent At (IST)",
  "WA Paid Response",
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
  "WA Unpaid Response",
  "WA Paid Response",
];

/**
 * Run this once from the Apps Script Editor to initialize headers, formatting,
 * and Paid/Unpaid + WhatsApp SENT/FAILED conditional styling on the sheet.
 */
function setupSheet() {
  const ctx = getSheetContext_();
  applySheetFormatting_(ctx.sheet, ctx.colMap);
  Logger.log("Sheet initialized: %s (%s columns)", ctx.sheet.getName(), ctx.totalCols);
}

/**
 * Run this once from the Apps Script Editor to create the 5-minute WhatsApp trigger.
 */
function createTimeTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "checkPaidAndSendWhatsApp") {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger("checkPaidAndSendWhatsApp")
    .timeBased()
    .everyMinutes(5)
    .create();

  Logger.log("5-minute trigger created for checkPaidAndSendWhatsApp");
}

/**
 * Health check endpoint (GET) so opening the Web App URL verifies deployment.
 */
function doGet() {
  return jsonResponse_({
    success: true,
    status: "ok",
    service: "workshop-leads-razorpay-whatsapp-sync",
    timestamp_ist: formatIst_(new Date()),
  });
}

/**
 * Main POST handler for:
 * 1. Landing page form submissions (application/x-www-form-urlencoded or JSON)
 * 2. Verified Razorpay events forwarded by Vercel/Cloudflare webhook (/api/payments-webinar/webhook)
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

  const ip = cleanString_(data.ip);
  const existingCity = existing ? cleanString_(getCol_(existing.values, ctx.colMap, "City")) : "";
  const existingIp = existing ? cleanString_(getCol_(existing.values, ctx.colMap, "IP Address")) : "";
  const shouldFetchGeo = Boolean(ip) && (!existing || !existingCity || (existingIp && existingIp !== ip));
  const geo = shouldFetchGeo ? fetchIpGeo_(ip) : {};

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
    "IP Address": ip,
    "Device Type": cleanString_(data.device_type) || detectDeviceType_(data.userAgent),
    "Page URL": cleanString_(data.page_url),
    "Referrer": cleanString_(data.referrer),
    "User Agent": cleanString_(data.userAgent),
    "Workshop": cleanString_(data.workshop),
    "City": cleanString_(geo.city),
    "Region": cleanString_(geo.regionName),
    "Country": cleanString_(geo.country),
    "IP Timezone": cleanString_(geo.timezone),
    "Latitude": cleanString_(geo.lat),
    "Longitude": cleanString_(geo.lon),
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
        "City",
        "Region",
        "Country",
        "IP Timezone",
        "Latitude",
        "Longitude",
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
    workshopPageVerified:
      data.workshop_page_verified === true || data.workshop_page_verified === "true",
    amountInr: paiseToRupees_(data.amount),
    currency: cleanString_(data.currency) || "INR",
    method: cleanString_(data.method),
    name: cleanString_(data.name),
    email: normalizeEmail_(data.email),
    phone10: normalizePhone_(data.contact || data.phone),
    workshop: cleanString_(data.workshop),
    paidAtIst: formatIst_(data.created_at),
    skipWhatsApp: data._skip_whatsapp === true,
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
    skipWhatsApp: false,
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

      // Backfill blank identity fields only - never overwrite form-captured values.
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
      SpreadsheetApp.flush();

      const waPaidStatus = paymentInfo.skipWhatsApp
        ? "SKIPPED_TEST"
        : tryImmediatePaidWhatsApp_(ctx, config, existing.rowNumber, existingRow);

      return jsonResponse_({
        success: true,
        matched: true,
        lead_id: cleanString_(getCol_(existingRow, ctx.colMap, "Lead ID")),
        payment_id: paymentInfo.paymentId,
        payment_status: "Paid",
        wa_paid_status: waPaidStatus,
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
  SpreadsheetApp.flush();

  const waPaidStatus = paymentInfo.skipWhatsApp
    ? "SKIPPED_TEST"
    : tryImmediatePaidWhatsApp_(ctx, config, nextRowNumber, newRow);

  return jsonResponse_({
    success: true,
    matched: false,
    created: true,
    lead_id: leadId,
    payment_id: paymentInfo.paymentId,
    payment_status: "Paid",
    wa_paid_status: waPaidStatus,
  });
}

/* ========================================================================== *
 * 3. WHATSAPP AUTOMATION (SendMsg API + 5-Minute Scheduled Trigger)
 * ========================================================================== */

/**
 * Scheduled trigger (runs every 5 minutes via createTimeTrigger):
 * - Sends `dec_unpaid` once for leads still Unpaid after WA_UNPAID_DELAY_MINUTES (default 5 min).
 * - Sends `dec_paid` once for any Paid lead that has not yet received confirmation
 *   (e.g., manual Paid updates or retries after a temporary API hiccup).
 */
function checkPaidAndSendWhatsApp() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    Logger.log("Could not acquire lock, another run is in progress.");
    return;
  }

  try {
    const config = getConfig_();
    if (!config.waUsername || !config.waPassword) {
      Logger.log("WhatsApp skipped: set WA_USERNAME and WA_PASSWORD in Project Settings -> Script Properties.");
      return;
    }

    const ctx = getSheetContext_();
    if (ctx.rows.length === 0) return;

    const nowMs = Date.now();
    const delayMs = Math.max(config.waUnpaidDelayMinutes, 0) * 60 * 1000;
    let sentCount = 0;
    let failedCount = 0;

    for (let i = 0; i < ctx.rows.length; i++) {
      const row = ctx.rows[i];
      const rowNum = i + 2;
      const status = cleanString_(getCol_(row, ctx.colMap, "Payment Status")).toUpperCase();
      const phone = cleanString_(getCol_(row, ctx.colMap, "Phone"));

      if (!phone) continue;

      if (status === "UNPAID") {
        const unpaidState = parseWaAttemptState_(getCol_(row, ctx.colMap, "WA Unpaid Status"));
        if (unpaidState.done) continue;

        if (delayMs > 0) {
          const submittedMs =
            parseIstTimestampMs_(getCol_(row, ctx.colMap, "Submitted At (IST)")) ||
            parseIstTimestampMs_(getCol_(row, ctx.colMap, "Updated At (IST)"));
          if (submittedMs !== null && nowMs - submittedMs < delayMs) {
            continue;
          }
        }

        const unpaidStatus = sendAndPersistWhatsApp_(ctx, config, rowNum, row, "unpaid", unpaidState.attempts);
        if (unpaidStatus === "SENT") sentCount++;
        else if (unpaidStatus && unpaidStatus.indexOf("FAILED") === 0) failedCount++;
      } else if (status === "PAID") {
        const paidState = parseWaAttemptState_(getCol_(row, ctx.colMap, "WA Paid Status"));
        if (paidState.done) continue;

        const paidStatus = sendAndPersistWhatsApp_(ctx, config, rowNum, row, "paid", paidState.attempts);
        if (paidStatus === "SENT") sentCount++;
        else if (paidStatus && paidStatus.indexOf("FAILED") === 0) failedCount++;
      }
    }

    Logger.log("checkPaidAndSendWhatsApp finished: sent=%s, failed=%s", sentCount, failedCount);
  } catch (err) {
    Logger.log("checkPaidAndSendWhatsApp error: %s", err && err.stack ? err.stack : String(err));
  } finally {
    lock.releaseLock();
  }
}

function tryImmediatePaidWhatsApp_(ctx, config, rowNumber, rowValues) {
  try {
    if (!config.waUsername || !config.waPassword) {
      Logger.log("Immediate Paid WhatsApp skipped: WA_USERNAME or WA_PASSWORD not set.");
      return "SKIPPED_NO_CREDS";
    }
    const phone = cleanString_(getCol_(rowValues, ctx.colMap, "Phone"));
    if (!phone) return "SKIPPED_NO_PHONE";

    const paidState = parseWaAttemptState_(getCol_(rowValues, ctx.colMap, "WA Paid Status"));
    if (paidState.done) return "ALREADY_SENT";

    return sendAndPersistWhatsApp_(ctx, config, rowNumber, rowValues, "paid", paidState.attempts);
  } catch (err) {
    Logger.log("Immediate Paid WhatsApp error (will retry via 5-min trigger): %s", String(err));
    return "DEFERRED_TO_TRIGGER";
  }
}

function sendAndPersistWhatsApp_(ctx, config, rowNumber, rowValues, mode, priorAttempts) {
  const isPaid = mode === "paid";
  const templateId = isPaid ? config.waTemplatePaid : config.waTemplateUnpaid;
  const statusHeader = isPaid ? "WA Paid Status" : "WA Unpaid Status";
  const sentAtHeader = isPaid ? "WA Paid Sent At (IST)" : "WA Unpaid Sent At (IST)";
  const responseHeader = isPaid ? "WA Paid Response" : "WA Unpaid Response";

  const phone = cleanString_(getCol_(rowValues, ctx.colMap, "Phone"));
  const result = sendWhatsAppMessage_(config, phone, templateId, rowNumber);

  if (result.skipped) {
    return "SKIPPED";
  }

  const nowIst = formatIst_(new Date());
  const responseText = sanitizeCell_("HTTP " + result.code + " | " + result.body);
  let nextStatus;

  if (result.success) {
    nextStatus = "SENT";
    writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, statusHeader, nextStatus, false);
    writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, sentAtHeader, nowIst, false);
    writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, responseHeader, responseText, true);
  } else {
    const attempts = (priorAttempts || 0) + 1;
    nextStatus =
      attempts >= MAX_WA_SEND_ATTEMPTS
        ? "FAILED (MAX)"
        : "FAILED (" + attempts + "/" + MAX_WA_SEND_ATTEMPTS + ")";
    writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, statusHeader, nextStatus, false);
    writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, responseHeader, responseText, true);
  }

  writeRowCell_(ctx.sheet, ctx.colMap, rowNumber, "Updated At (IST)", nowIst, false);
  SpreadsheetApp.flush();
  return nextStatus;
}

function sendWhatsAppMessage_(config, phone, templateId, rowNum) {
  if (!config.waUsername || !config.waPassword) {
    return {
      skipped: true,
      success: false,
      code: 0,
      body: "Missing WA_USERNAME or WA_PASSWORD in Script Properties",
    };
  }

  const normalizedPhone = formatWhatsAppPhone_(phone);
  if (!normalizedPhone || normalizedPhone.length < 10) {
    return {
      skipped: false,
      success: false,
      code: 0,
      body: "Invalid phone number: " + cleanString_(phone),
    };
  }

  const payload = {
    user: config.waUsername,
    pass: config.waPassword,
    whatsapptosend: [
      {
        from: config.waPhoneNumberId,
        to: normalizedPhone,
        templateid: templateId,
        smsgid: "row" + rowNum + "_" + templateId + "_" + new Date().getTime(),
        placeholders: [{}],
        buttons: [{}],
      },
    ],
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  };

  try {
    const response = UrlFetchApp.fetch(config.waApiUrl, options);
    const code = response.getResponseCode();
    const body = response.getContentText();
    return {
      skipped: false,
      success: code >= 200 && code < 300,
      code: code,
      body: body,
    };
  } catch (err) {
    return {
      skipped: false,
      success: false,
      code: 0,
      body: "EXCEPTION: " + String(err),
    };
  }
}

function parseWaAttemptState_(rawFlag) {
  const flag = cleanString_(rawFlag).toUpperCase();
  if (!flag) return { done: false, attempts: 0 };
  if (flag === "SENT" || flag === "FAILED (MAX)") return { done: true, attempts: MAX_WA_SEND_ATTEMPTS };
  const match = flag.match(/FAILED\s*\((\d+)\s*\/\s*\d+\)/);
  if (match) {
    const count = Number(match[1]);
    return {
      done: count >= MAX_WA_SEND_ATTEMPTS,
      attempts: isFinite(count) ? count : 1,
    };
  }
  if (flag === "FAILED") return { done: false, attempts: 1 };
  return { done: false, attempts: 0 };
}

function formatWhatsAppPhone_(phone) {
  const digits = cleanString_(phone).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return "91" + digits;
  if (digits.length === 11 && digits.charAt(0) === "0") return "91" + digits.slice(1);
  return digits;
}

function writeRowCell_(sheet, colMap, rowNumber, header, value, isText) {
  const idx = colMap[header];
  if (idx === undefined) return;
  const cell = sheet.getRange(rowNumber, idx + 1);
  if (isText) cell.setNumberFormat("@");
  cell.setValue(value === undefined || value === null ? "" : value);
}

/* ========================================================================== *
 * 4. SHEET INITIALIZATION, MATCHING & FORMATTING HELPERS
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

  const delayRaw = cleanString_(props.getProperty("WA_UNPAID_DELAY_MINUTES"));
  const delayNum = delayRaw !== "" ? Number(delayRaw) : DEFAULT_WA_UNPAID_DELAY_MINUTES;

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
    waApiUrl: cleanString_(props.getProperty("WA_API_URL")) || DEFAULT_WA_API_URL,
    waPhoneNumberId:
      cleanString_(props.getProperty("WA_PHONE_NUMBER_ID")) || DEFAULT_WA_PHONE_NUMBER_ID,
    waTemplatePaid:
      cleanString_(props.getProperty("WA_TEMPLATE_PAID")) || DEFAULT_WA_TEMPLATE_PAID,
    waTemplateUnpaid:
      cleanString_(props.getProperty("WA_TEMPLATE_UNPAID")) || DEFAULT_WA_TEMPLATE_UNPAID,
    waUsername: cleanString_(props.getProperty("WA_USERNAME")),
    waPassword: cleanString_(props.getProperty("WA_PASSWORD")),
    waUnpaidDelayMinutes:
      isFinite(delayNum) && delayNum >= 0 ? delayNum : DEFAULT_WA_UNPAID_DELAY_MINUTES,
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

  const rules = [];
  const dataRowCount = Math.max(sheet.getMaxRows() - 1, 1);

  const statusIdx = colMap["Payment Status"];
  if (statusIdx !== undefined) {
    const statusColRange = sheet.getRange(2, statusIdx + 1, dataRowCount, 1);
    rules.push(
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo("Paid")
        .setBackground("#dcfce7")
        .setFontColor("#166534")
        .setBold(true)
        .setRanges([statusColRange])
        .build(),
    );
    rules.push(
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo("Unpaid")
        .setBackground("#fee2e2")
        .setFontColor("#991b1b")
        .setBold(true)
        .setRanges([statusColRange])
        .build(),
    );
  }

  ["WA Unpaid Status", "WA Paid Status"].forEach(function (waHeader) {
    const waIdx = colMap[waHeader];
    if (waIdx !== undefined) {
      const waRange = sheet.getRange(2, waIdx + 1, dataRowCount, 1);
      rules.push(
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo("SENT")
          .setBackground("#dcfce7")
          .setFontColor("#166534")
          .setBold(true)
          .setRanges([waRange])
          .build(),
      );
      rules.push(
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextContains("FAILED")
          .setBackground("#fee2e2")
          .setFontColor("#991b1b")
          .setBold(true)
          .setRanges([waRange])
          .build(),
      );
    }
  });

  if (rules.length > 0) {
    sheet.setConditionalFormatRules(rules);
  }

  TEXT_FORMAT_HEADERS.forEach(function (header) {
    const idx = colMap[header];
    if (idx !== undefined) {
      sheet.getRange(2, idx + 1, dataRowCount, 1).setNumberFormat("@");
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
 * 5. UTILITY & SECURITY HELPERS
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

function fetchIpGeo_(ip) {
  const cleanIp = cleanString_(ip);
  if (!cleanIp) return {};
  if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|localhost$)/i.test(cleanIp)) {
    return {};
  }
  try {
    const res = UrlFetchApp.fetch(
      "http://ip-api.com/json/" +
        encodeURIComponent(cleanIp) +
        "?fields=status,city,regionName,country,timezone,lat,lon",
      { muteHttpExceptions: true },
    );
    if (res.getResponseCode() !== 200) return {};
    const parsed = JSON.parse(res.getContentText());
    if (!parsed || parsed.status !== "success") return {};
    return {
      city: cleanString_(parsed.city),
      regionName: cleanString_(parsed.regionName),
      country: cleanString_(parsed.country),
      timezone: cleanString_(parsed.timezone),
      lat: parsed.lat !== undefined && parsed.lat !== null ? String(parsed.lat) : "",
      lon: parsed.lon !== undefined && parsed.lon !== null ? String(parsed.lon) : "",
    };
  } catch (err) {
    return {};
  }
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

function parseIstTimestampMs_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) {
    return value.getTime();
  }
  const str = cleanString_(value);
  if (!str) return null;
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (match) {
    const isoIst =
      match[1] +
      "-" +
      match[2] +
      "-" +
      match[3] +
      "T" +
      match[4] +
      ":" +
      match[5] +
      ":" +
      (match[6] || "00") +
      "+05:30";
    const ms = Date.parse(isoIst);
    return isNaN(ms) ? null : ms;
  }
  const parsed = Date.parse(str);
  return isNaN(parsed) ? null : parsed;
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
 * 6. BUILT-IN SELF-TESTS (Run from Apps Script Editor)
 * ========================================================================== */

/**
 * Simulates form submit, re-submit, Razorpay Paid confirmation, and retry
 * without sending real WhatsApp messages to a fake number.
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
    utm_campaign: "meta_ads_dec19",
    utm_term: "bangalore",
    utm_content: "video_v1",
    fbclid: "IwAR_test_fbclid_123",
    gclid: "",
    ip: "103.21.58.12",
    device_type: "Mobile",
    page_url: "https://webinar.da360.ai/?utm_source=meta&utm_campaign=meta_ads_dec19",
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
      _skip_whatsapp: true,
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
      _skip_whatsapp: true,
    },
    "",
  );
  Logger.log("4. Webhook Retry: %s", retryRes.getContent());
}

/**
 * Optional manual WhatsApp test: set TEST_WA_PHONE (10-digit Indian number) in
 * Script Properties and run this function to test sending `dec_paid` / `dec_unpaid`.
 */
function testWhatsAppSend() {
  const props = PropertiesService.getScriptProperties();
  const testPhone = cleanString_(props.getProperty("TEST_WA_PHONE"));
  if (!testPhone) {
    throw new Error("Set TEST_WA_PHONE in Project Settings -> Script Properties first.");
  }
  const config = getConfig_();
  const unpaidRes = sendWhatsAppMessage_(config, testPhone, config.waTemplateUnpaid, 999);
  Logger.log("Unpaid template (%s) result: %s", config.waTemplateUnpaid, JSON.stringify(unpaidRes));
  const paidRes = sendWhatsAppMessage_(config, testPhone, config.waTemplatePaid, 999);
  Logger.log("Paid template (%s) result: %s", config.waTemplatePaid, JSON.stringify(paidRes));
}

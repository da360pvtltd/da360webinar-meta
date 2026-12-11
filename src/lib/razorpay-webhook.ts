import {
  defaultWorkshopAmountPaise,
  defaultWorkshopPaymentPageIds,
  defaultWorkshopTitleKeywords,
  googleAppsScriptUrl,
  workshopName,
} from "./payment-config";

export type WebhookEnv = {
  RAZORPAY_WEBHOOK_SECRET: string;
  INTERNAL_SHARED_SECRET: string;
  RAZORPAY_PAYMENT_LINK_ID?: string;
  RAZORPAY_PAYMENT_PAGE_ID?: string;
  RAZORPAY_EXPECTED_AMOUNT_PAISE?: string;
  GOOGLE_APPS_SCRIPT_URL?: string;
};

type LooseRecord = Record<string, unknown>;

const SUPPORTED_PAID_EVENTS = new Set([
  "payment_link.paid",
  "payment.captured",
  "order.paid",
]);

function asRecord(value: unknown): LooseRecord {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as LooseRecord;
  }
  return {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function pickNoteValue(notes: LooseRecord, keys: string[]): string {
  for (const key of keys) {
    const direct = asString(notes[key]);
    if (direct) return direct;
  }
  const lowerMap = new Map<string, string>();
  for (const [k, v] of Object.entries(notes)) {
    const str = asString(v);
    if (str) lowerMap.set(k.toLowerCase(), str);
  }
  for (const key of keys) {
    const found = lowerMap.get(key.toLowerCase());
    if (found) return found;
  }
  return "";
}

function readEnvVar(env: Partial<WebhookEnv> | undefined, key: keyof WebhookEnv): string {
  const fromWorkerEnv = env?.[key];
  if (typeof fromWorkerEnv === "string" && fromWorkerEnv.trim()) {
    return fromWorkerEnv.trim();
  }
  const procEnv =
    typeof process !== "undefined" && process?.env ? process.env : undefined;
  const fromProcessEnv = procEnv?.[key];
  return typeof fromProcessEnv === "string" ? fromProcessEnv.trim() : "";
}

function resolveWebhookEnv(env: Partial<WebhookEnv> | undefined): WebhookEnv {
  return {
    RAZORPAY_WEBHOOK_SECRET: readEnvVar(env, "RAZORPAY_WEBHOOK_SECRET"),
    INTERNAL_SHARED_SECRET: readEnvVar(env, "INTERNAL_SHARED_SECRET"),
    RAZORPAY_PAYMENT_LINK_ID: readEnvVar(env, "RAZORPAY_PAYMENT_LINK_ID") || undefined,
    RAZORPAY_PAYMENT_PAGE_ID: readEnvVar(env, "RAZORPAY_PAYMENT_PAGE_ID") || undefined,
    RAZORPAY_EXPECTED_AMOUNT_PAISE: readEnvVar(env, "RAZORPAY_EXPECTED_AMOUNT_PAISE") || undefined,
    GOOGLE_APPS_SCRIPT_URL: readEnvVar(env, "GOOGLE_APPS_SCRIPT_URL") || undefined,
  };
}

function parseCommaList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function resolveAllowedPageIds(env: WebhookEnv): string[] {
  const configured = [
    ...parseCommaList(env.RAZORPAY_PAYMENT_PAGE_ID),
    ...parseCommaList(env.RAZORPAY_PAYMENT_LINK_ID),
  ];
  if (configured.includes("*")) return [];
  if (configured.length > 0) return Array.from(new Set(configured));
  return defaultWorkshopPaymentPageIds;
}

function resolveExpectedAmountPaise(env: WebhookEnv): number {
  if (env.RAZORPAY_EXPECTED_AMOUNT_PAISE !== undefined) {
    const parsed = Number(env.RAZORPAY_EXPECTED_AMOUNT_PAISE);
    if (Number.isFinite(parsed)) return parsed;
  }
  return defaultWorkshopAmountPaise;
}

export async function handleRazorpayWebhook(
  request: Request,
  rawEnv?: Partial<WebhookEnv>,
): Promise<Response> {
  const env = resolveWebhookEnv(rawEnv);
  if (request.method !== "POST") {
    return Response.json(
      {
        status: "Webhook endpoint active",
        message: "Use POST for Razorpay events",
      },
      {
        status: 405,
        headers: { Allow: "POST" },
      },
    );
  }

  try {
    if (!env?.RAZORPAY_WEBHOOK_SECRET || !env?.INTERNAL_SHARED_SECRET) {
      return Response.json(
        {
          success: false,
          error: "Missing webhook configuration",
        },
        { status: 500 },
      );
    }

    const rawBody = await request.arrayBuffer();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature || !/^[a-fA-F0-9]{64}$/.test(signature)) {
      return Response.json(
        {
          success: false,
          error: "Invalid or missing signature",
        },
        { status: 401 },
      );
    }

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(env.RAZORPAY_WEBHOOK_SECRET),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["verify"],
    );

    const signatureBytes = Uint8Array.from(
      signature.match(/.{2}/g)!.map((hex) => parseInt(hex, 16)),
    );

    const valid = await crypto.subtle.verify("HMAC", key, signatureBytes, rawBody);

    if (!valid) {
      return Response.json(
        {
          success: false,
          error: "Invalid Razorpay signature",
        },
        { status: 401 },
      );
    }

    const body = asRecord(JSON.parse(new TextDecoder().decode(rawBody)));
    const event = asString(body.event);

    // Supports both Razorpay Payment Links (payment_link.paid)
    // and Razorpay Payment Pages / Orders (payment.captured, order.paid).
    if (!SUPPORTED_PAID_EVENTS.has(event)) {
      return Response.json({
        success: true,
        ignored: true,
        event,
      });
    }

    const bodyPayload = asRecord(body.payload);
    const payment = asRecord(asRecord(bodyPayload.payment).entity);
    const paymentLink = asRecord(asRecord(bodyPayload.payment_link).entity);
    const order = asRecord(asRecord(bodyPayload.order).entity);

    const paymentId = asString(payment.id);
    const paymentStatus = asString(payment.status);
    const orderId = asString(payment.order_id) || asString(order.id);
    const paymentLinkId = asString(paymentLink.id);
    const paymentLinkIdOnPayment = asString(payment.payment_link_id);
    const eventId =
      request.headers.get("x-razorpay-event-id") || (paymentId ? `${event}:${paymentId}` : "");

    const notes: LooseRecord = {
      ...asRecord(order.notes),
      ...asRecord(paymentLink.notes),
      ...asRecord(payment.notes),
    };

    const allowedPageIds = resolveAllowedPageIds(env);
    const expectedAmountPaise = resolveExpectedAmountPaise(env);
    const amountPaise = Number(payment.amount ?? order.amount_paid ?? paymentLink.amount_paid ?? 0);

    // 1. Amount filter: ignore all non-workshop payments (defaults to ₹79 = 7900 paise)
    if (expectedAmountPaise > 0 && amountPaise !== expectedAmountPaise) {
      console.info("Ignored Razorpay event: amount mismatch", {
        event,
        paymentId,
        amountPaise,
        expectedAmountPaise,
      });
      return Response.json({
        success: true,
        ignored: true,
        reason: "amount_mismatch",
      });
    }

    const notesPageId = pickNoteValue(notes, ["payment_page_id", "page_id", "payment_link_id"]);
    const paymentDescription = asString(payment.description);
    const orderReceipt = asString(order.receipt);
    const paymentLinkTitle = asString(paymentLink.title) || asString(paymentLink.description);

    const explicitIds = [paymentLinkId, paymentLinkIdOnPayment, notesPageId].filter(Boolean);
    const searchableText = [
      ...explicitIds,
      paymentDescription,
      orderReceipt,
      paymentLinkTitle,
      asString(payment.invoice_id),
      JSON.stringify(notes),
    ].join(" ");

    const detectedPageIds = Array.from(
      new Set(searchableText.match(/\b(?:plink|pl)_[A-Za-z0-9]+\b/g) || []),
    );

    const matchesAllowedPageId =
      allowedPageIds.length > 0 &&
      allowedPageIds.some(
        (id) => explicitIds.includes(id) || detectedPageIds.includes(id) || searchableText.includes(id),
      );

    const matchesWorkshopTitle = defaultWorkshopTitleKeywords.some((kw) =>
      searchableText.toLowerCase().includes(kw.toLowerCase()),
    );

    // 2. Payment Link / Payment Page ID filter
    if (event === "payment_link.paid" && allowedPageIds.length > 0 && !matchesAllowedPageId) {
      console.info("Ignored payment_link.paid: wrong link/page ID", {
        paymentId,
        paymentLinkId,
        allowedPageIds,
      });
      return Response.json({
        success: true,
        ignored: true,
        reason: "payment_link_mismatch",
      });
    }

    if (allowedPageIds.length > 0 && detectedPageIds.length > 0 && !matchesAllowedPageId) {
      console.info("Ignored Razorpay event: different payment page/link ID", {
        event,
        paymentId,
        detectedPageIds,
        allowedPageIds,
      });
      return Response.json({
        success: true,
        ignored: true,
        reason: "payment_page_mismatch",
      });
    }

    const workshopPageVerified = matchesAllowedPageId || matchesWorkshopTitle;

    const isPaymentConfirmed =
      Boolean(paymentId) &&
      (event === "payment_link.paid"
        ? paymentStatus === "captured" &&
          asString(paymentLink.status) === "paid" &&
          Number(paymentLink.amount_paid ?? 0) >= Number(paymentLink.amount ?? 0)
        : event === "payment.captured"
          ? paymentStatus === "captured"
          : paymentStatus === "captured" || asString(order.status) === "paid");

    if (!eventId || !isPaymentConfirmed) {
      return Response.json(
        {
          success: false,
          error: "Payment confirmation incomplete",
        },
        { status: 422 },
      );
    }

    const linkCustomer = asRecord(paymentLink.customer);

    const contact =
      asString(payment.contact) ||
      asString(linkCustomer.contact) ||
      pickNoteValue(notes, ["phone", "whatsapp", "whatsapp_number", "mobile", "contact"]);

    const email =
      asString(payment.email) ||
      asString(linkCustomer.email) ||
      pickNoteValue(notes, ["email", "email_address"]);

    const customerName =
      asString(linkCustomer.name) ||
      pickNoteValue(notes, ["name", "full_name", "fullname", "customer_name"]);

    if (!contact && !email) {
      return Response.json(
        {
          success: false,
          error: "Customer phone and email missing",
        },
        { status: 422 },
      );
    }

    const payload = {
      action: "razorpay_event",
      token: env.INTERNAL_SHARED_SECRET,
      event_id: eventId,
      event,
      lead_id: pickNoteValue(notes, ["lead_id"]),
      order_id: orderId,
      payment_id: paymentId,
      payment_ref_id:
        paymentLinkId ||
        paymentLinkIdOnPayment ||
        notesPageId ||
        detectedPageIds[0] ||
        asString(payment.invoice_id),
      workshop_page_verified: workshopPageVerified,
      amount: amountPaise,
      currency: asString(payment.currency) || asString(order.currency) || "INR",
      method: asString(payment.method),
      name: customerName,
      email,
      contact,
      workshop: workshopName,
      created_at: payment.created_at ?? body.created_at ?? Math.floor(Date.now() / 1000),
      error_description: "",
    };

    const targetAppsScriptUrl = env.GOOGLE_APPS_SCRIPT_URL || googleAppsScriptUrl;

    const response = await fetch(targetAppsScriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    const responseText = await response.text();
    let result: LooseRecord = {};
    try {
      result = asRecord(JSON.parse(responseText));
    } catch {
      console.error("Google Sheets returned non-JSON response", response.status);
      return Response.json(
        {
          success: false,
          error: "Google Sheets returned invalid response",
        },
        { status: 502 },
      );
    }

    if (!response.ok || result.success !== true) {
      console.error("Google Sheets payment update failed", response.status, asString(result.error));
      return Response.json(
        {
          success: false,
          error: "Google Sheets update failed",
        },
        { status: 502 },
      );
    }

    return Response.json({
      success: true,
      message: result.ignored ? "Payment ignored (not this workshop)" : "Payment processed successfully",
      payment_id: paymentId,
      matched: Boolean(result.matched),
      duplicate: Boolean(result.duplicate),
      ignored: Boolean(result.ignored),
      reason: asString(result.reason) || undefined,
    });
  } catch (error) {
    console.error("Razorpay webhook processing failed", error);
    return Response.json(
      {
        success: false,
        error: "Webhook processing failed",
      },
      { status: 500 },
    );
  }
}

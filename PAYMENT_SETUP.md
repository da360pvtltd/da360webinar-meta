# Payment & Google Sheets Setup

## How the Single-Row `Paid` / `Unpaid` Flow Works

1. **Form submission (`src/components/landing/BookingForm.tsx`)**:
   - Captures `name`, `email`, `phone` (normalized 10-digit Indian mobile number), `ip`, `userAgent`, `device_type`, `page_url`, `referrer`, `workshop`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `fbclid`, and `gclid`.
   - POSTs to `googleAppsScriptUrl` (`src/lib/payment-config.ts`), creating **1 row** marked `Unpaid` with an IST timestamp (`Asia/Kolkata`).
   - If the same phone/email submits again while still `Unpaid`, the existing row is updated in place (no duplicate row). If already `Paid`, it is never downgraded back to `Unpaid`.
   - Redirects to Razorpay only after Apps Script returns `{ "success": true }`.

2. **Razorpay payment confirmation (`src/lib/razorpay-webhook.ts` → `google-apps-script/Code.gs`)**:
   - **Workshop-only filtering (built in by default):**
     - Accepts **only** ₹79 (`7900` paise) payments (`defaultWorkshopAmountPaise` in `src/lib/payment-config.ts`, overridable via `RAZORPAY_EXPECTED_AMOUNT_PAISE` in Vercel or `EXPECTED_AMOUNT_INR` in Apps Script; set `0` to disable).
     - Filters to your workshop Payment Page ID **`pl_U4iGtO2TDSuCEZ`** (`https://rzp.io/rzp/BCH4EgfT`, overridable via `RAZORPAY_PAYMENT_PAGE_ID` in Vercel or `ALLOWED_PAYMENT_PAGE_IDS` in Apps Script).
     - In Apps Script, payments that do **not** match an existing workshop form lead in `Leads` are **ignored** unless explicitly tagged with `pl_U4iGtO2TDSuCEZ` — preventing unrelated DA360 course/product payments on the shared Razorpay account from entering your workshop sheet.
   - Supports **both** Razorpay Payment Links (`payment_link.paid`) and Razorpay Payment Pages (`payment.captured`, `order.paid`).
   - Matches the existing lead row by `Lead ID`, normalized last-10-digit `Phone`, or lowercase `Email`, and updates that **same row** from `Unpaid` → `Paid` with `Amount (INR)` (auto-converted from paise), `Payment Method`, `Payment ID`, `Order ID`, and `Paid At (IST)`.
   - Deduplicates retries via `Payment ID` and `Razorpay Event ID`.

---

## Step 1: Set Up Google Sheet & Apps Script

1. Open your Google Sheet → **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with [`google-apps-script/Code.gs`](./google-apps-script/Code.gs) and save.
3. Go to **Project Settings (gear icon) → Script Properties → Add script property**:
   - `INTERNAL_SHARED_SECRET` = a strong random secret (must match the `INTERNAL_SHARED_SECRET` on your Cloudflare Worker).
   - *(Optional)* `SHEET_NAME` = custom tab name (defaults to `Leads`).
   - *(Optional)* `EXPECTED_AMOUNT_INR` = `79` (only set if this Razorpay account processes other products/amounts and you want to ignore unrelated payments).
4. In the Apps Script Editor toolbar, select **`setupSheet`** and click **Run** (approve permissions when prompted). This creates the `Leads` tab, headers, freeze row, filter, text formatting, and green/red `Paid`/`Unpaid` conditional formatting.
5. *(Optional verification)* Run **`testFullFlow`** from the editor and confirm only **1 row** is created for `test-priya@example.com` and transitions cleanly from `Unpaid` → `Paid` (then delete the test row).
6. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. Copy the deployed `/exec` URL and paste it into `googleAppsScriptUrl` in [`src/lib/payment-config.ts`](./src/lib/payment-config.ts).
   - Opening the `/exec` URL in a browser should return `{ "success": true, "status": "ok", ... }`.
   - Whenever you edit `Code.gs` later, deploy a **new version** (**Deploy → Manage deployments → Edit → New version**).

---

## Step 2: Configure Razorpay Webhook (Recommended: via Cloudflare Worker)

> **Why route Razorpay through `/api/payments-webinar/webhook` instead of directly to Google Apps Script?**
> Google Apps Script always responds with an HTTP `302 Found` redirect and does not expose HTTP request headers (`x-razorpay-signature`) to `doPost(e)`. Razorpay treats `3xx` redirects as failed deliveries and auto-disables webhooks after repeated failures. Your Cloudflare Worker endpoint in `src/server.ts` verifies `x-razorpay-signature` via HMAC-SHA256, follows Google's `302` redirect, and returns a clean `200 OK` to Razorpay.

1. Set these secrets on your Cloudflare Worker (`da360ai-red-hue-template`):
   - `RAZORPAY_WEBHOOK_SECRET` *(required)* — your Razorpay webhook signing secret.
   - `INTERNAL_SHARED_SECRET` *(required)* — exact same secret stored in Apps Script Properties.
   - *(Optional)* `GOOGLE_APPS_SCRIPT_URL` — overrides `googleAppsScriptUrl` from `src/lib/payment-config.ts`.
   - *(Optional)* `RAZORPAY_PAYMENT_LINK_ID` — set only if using a specific Razorpay Payment Link (`plink_...`) and you want to ignore other links.
   - *(Optional)* `RAZORPAY_PAYMENT_PAGE_ID` — set only if using a specific Razorpay Payment Page and you want to filter by page ID.
   - *(Optional)* `RAZORPAY_EXPECTED_AMOUNT_PAISE` — e.g. `7900` for ₹79 if sharing one Razorpay account across different priced products.
2. In **Razorpay Dashboard → Account & Settings → Webhooks → Add New Webhook**:
   - **Webhook URL:** `https://webinar.da360.ai/api/payments-webinar/webhook`
   - **Secret:** your `RAZORPAY_WEBHOOK_SECRET`
   - **Active Events:** check **`payment_link.paid`**, **`payment.captured`**, and **`order.paid`**.

### Fallback: Direct Razorpay → Apps Script Mode (Not Recommended for Production)

`google-apps-script/Code.gs` also supports receiving raw Razorpay JSON directly at:
`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?token=<INTERNAL_SHARED_SECRET>`

If you ever use this mode temporarily, also add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to Apps Script **Script Properties** so `Code.gs` verifies each `payment.id` directly against the Razorpay Payments API. Keep in mind Razorpay may still flag Google's `302` redirect as a delivery failure — use `/api/payments-webinar/webhook` for reliable production delivery.

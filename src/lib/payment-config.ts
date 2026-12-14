const liveRazorpayPaymentUrl = "https://rzp.io/rzp/BCH4EgfT";
const testRazorpayPaymentUrl = "https://rzp.io/rzp/G1ybLoK";

export const razorpayPaymentUrl = import.meta.env.DEV
  ? testRazorpayPaymentUrl
  : liveRazorpayPaymentUrl;

// Workshop-only Razorpay filters (override via Vercel env vars if the workshop link/price changes)
export const defaultWorkshopPaymentPageIds = ["pl_U4iGtO2TDSuCEZ"];
export const defaultWorkshopTitleKeywords = ["Create Live Meta Ads"];
export const defaultWorkshopAmountPaise = 7900; // ₹79

export const googleAppsScriptUrl =
  "https://script.google.com/macros/s/AKfycbyM7F-9CXZQ1JhzToAb-m2shsUYvCmndAlfR64kVOv0eErq8OY9FI0twmyTwozGVAGF/exec";

export const workshopName = "Meta Ads Workshop - 19 Dec 2026";

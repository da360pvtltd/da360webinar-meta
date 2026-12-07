const liveRazorpayPaymentUrl = "https://rzp.io/rzp/BCH4EgfT";
const testRazorpayPaymentUrl = "https://rzp.io/rzp/G1ybLoK";

export const razorpayPaymentUrl = import.meta.env.DEV
  ? testRazorpayPaymentUrl
  : liveRazorpayPaymentUrl;

export const googleAppsScriptUrl =
  "https://script.google.com/macros/s/AKfycbzXYi0fXDA1FqOZ1m53Gx2gezWxWhf6Zk6aR62HoG6bL0PaC3YxtJ-sokvFAeOU1_jm/exec";

export const workshopName = "Meta Ads Workshop - 12 Dec 2026";

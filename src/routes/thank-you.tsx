import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/thank-you")({
  component: ThankYou,
  head: () => ({
    meta: [
      { title: "Thank You · Seat Reserved | Digital Academy 360" },
      {
        name: "description",
        content:
          "Your seat for the Meta Ads Workshop is reserved. See you on 19th December in JP Nagar, Bangalore.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function ThankYou() {
  return (
    <main className="ty-page">
      <div className="ty-card">
        <div className="ty-check" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
          </svg>
        </div>
        <div className="ty-kicker">
          Payment page
        </div>
        <h1>Thank you for your interest.</h1>
        <p className="ty-sub">
          Please keep your Razorpay payment confirmation for your records.
        </p>
        <p className="ty-sub">
          This is a reminder that you are scheduled to attend the Meta ads workshop on 19th DECEMBER
          at 10:00 AM at Digital Academy 360, JP Nagar.
        </p>

        <div className="ty-details">
          <div className="ty-row">
            <span>📅 Date</span>
            <strong>Saturday, 19th December 2026</strong>
          </div>
          <div className="ty-row">
            <span>🕙 Time</span>
            <strong>10:00 AM on words </strong>
          </div>
          <div className="ty-row">
            <span>📍 Venue</span>
            <strong>Digital Academy 360, J. P. Nagar, Bengaluru 560078</strong>
          </div>
          <div className="ty-row">
            <strong>Please arrive a few minutes before the scheduled start time.</strong>
          </div>
        </div>

        <div className="ty-next">
          <h3>Please note the following before attending:</h3>
          <ul>
            <li>Bring your laptop, as the session includes live, hands-on activities.</li>
            <li>
              You will learn how to set up campaigns, generate leads, and scale a business using
              Meta Ads.
            </li>
            <li>
              If you have any questions related to Meta Ads or digital marketing that you want
              addressed during the session, write them down and bring them with you.
            </li>
          </ul>
        </div>

        <div className="ty-actions">
          <a
            className="btn-hero"
            href="https://wa.me/919035354441"
            target="_blank"
            rel="noopener noreferrer"
          >
            Message us on WhatsApp
          </a>
          <Link to="/" className="ty-back">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}

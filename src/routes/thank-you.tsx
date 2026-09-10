import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
// import tpVideo from '@/assets/tp.mp4';

export const Route = createFileRoute("/thank-you")({
  component: ThankYou,
  head: () => ({
    meta: [
      { title: "Thank You · Seat Reserved | Digital Academy 360" },
      { name: "description", content: "Your seat for the n8n Automation Workshop is reserved. See you on May 30 in JP Nagar, Bangalore." },
      { name: "robots", content: "noindex, nofollow" },
    ],
    scripts: [
      {
        type: "text/javascript",
        children: `fbq('track', 'Purchase', {
          value: 79,
          currency: 'INR',
          content_name: 'Webinar Signup',
          content_category: 'Webinar'
        });`,
      },
    ],
  }),
});

function ThankYou() {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(true);

  const handlePlay = () => {
    videoRef.current?.play();
    setPlaying(true);
  };

  return (
    <main className="ty-page">
      <div className="ty-card">
        <div className="ty-check" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="ty-kicker">Payment received</div>
        <h1>Your registration has been confirmed.</h1>
        <p className="ty-sub">
          This is a reminder that you are scheduled to attend the Meta ads  workshop ON 19TH SEPTEMBER at 10:00 AM at Digital Academy 360, JP Nagar.
        </p>

        {/* ── Video ── */}
        <div style={{ width: '100%', margin: '1.5rem 0' }}>
          <div className="relative rounded-2xl overflow-hidden group">
            
            {!playing && (
              <div
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
                onClick={handlePlay}
              >
                <div className="w-20 h-20 rounded-full bg-crimson flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="ty-details">
          <div className="ty-row"><span>📅 Date</span><strong>Saturday, 19TH SEPTEMBER 2026</strong></div>
          <div className="ty-row"><span>🕙 Time</span><strong>10:00 AM to 1:00 PM</strong></div>
          <div className="ty-row"><span>📍 Venue</span><strong>Digital Academy 360, J. P. Nagar, Bengaluru 560078
</strong></div>
          <div className="ty-row"><strong>Please arrive a few minutes before the scheduled start time.</strong></div>
        </div>

        <div className="ty-next">
          <h3>Please note the following before attending:</h3>
          <ul>
            <li>Bring your laptop, as the session includes live, hands-on activities.</li>
            <li>You will learn how to set up campaigns, generate leads, and scale a business using Meta Ads.</li>
            <li>If you have any questions related to Meta Ads or digital marketing that you want addressed during the session, write them down and bring them with you.</li>
          </ul>
        </div>


        <div className="ty-actions">
          <a className="btn-hero" href="https://wa.me/919035354441" target="_blank" rel="noopener noreferrer">
            Message us on WhatsApp
          </a>
          <Link to="/" className="ty-back">← Back to home</Link>
        </div>
      </div>
    </main>
  );
}
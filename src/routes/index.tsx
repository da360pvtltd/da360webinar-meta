import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { VideoSection } from "@/components/landing/VideoSection";
import { BonusCard } from "@/components/landing/BonusCard";
import { StickyCTA } from "@/components/landing/StickyCTA";
import { RealPractitioners } from "@/components/landing/RealPractitioners";
import { WorkshopWorth } from "@/components/landing/WorkshopWorth";
import { SocialProof } from "@/components/landing/SocialProof";
import { Testimonial } from "@/components/landing/Testimonial";
import { VideoTestimonial } from "@/components/landing/VideoTestimonial";
import { ToolsGrid } from "@/components/landing/ToolsGrid";
import { SkillStack } from "@/components/landing/SkillStack";
import { Mentor } from "@/components/landing/Mentor";
import { MentorBooking } from "@/components/landing/MentorBooking";
import { BonusResources } from "@/components/landing/BonusResources";
import { WorkshopFor } from "@/components/landing/WorkshopFor";
import { Venue } from "@/components/landing/Venue";

import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";



export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Webinar — Master ChatGPT & Essential AI Tools in 3 Hours" },
      { name: "description", content: "Join 10000+ learners in a live 3-hour workshop. Master ChatGPT and essential AI tools to automate work and future-proof your career." },
      { property: "og:title", content: "AIgnite — Master ChatGPT & Essential AI Tools in 3 Hours" },
      { property: "og:description", content: "Live workshop with 10000+ learners. Automate tedious work and master AI in just 3 hours." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <VideoSection />
        <BonusCard />
        <RealPractitioners />
        <WorkshopWorth />
        <SocialProof />
        <VideoTestimonial />
        <Testimonial /> 
        <ToolsGrid />
        <SkillStack />
        <Mentor />
        <MentorBooking />
        <BonusResources />
        <WorkshopFor />
        <Venue />
        <FAQ />
      </main>
      <StickyCTA />
      <Footer />
    </div>
  );
}

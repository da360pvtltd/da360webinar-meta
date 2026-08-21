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
     { title: "Meta Ads Workshop — Create High-Converting Ads in 3 Hours" },
    { name: "description", content: "Join  learners in a live 3-hour Meta Ads workshop. Learn to create, launch, and optimize ads that drive results." },
    { property: "og:title", content: "Meta Ads Workshop — Create High-Converting Ads in 3 Hours" },
    { property: "og:description", content: "Master Meta Ads in just 3 hours. Learn ad creation, targeting, campaign setup, and optimization in this live workshop." },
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

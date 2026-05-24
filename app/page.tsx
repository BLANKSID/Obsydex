import { Nav } from "@/components/Nav";
import { Hero } from "@/components/hero/Hero";
import { Problem } from "@/components/sections/Problem";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Architecture } from "@/components/sections/Architecture";
import { Voices } from "@/components/sections/Voices";
import { Faq } from "@/components/sections/Faq";
import { EarlyAccess } from "@/components/sections/EarlyAccess";
import { Footer } from "@/components/Footer";
import { SectionDivider } from "@/components/SectionDivider";

export default function HomePage() {
  return (
    <main className="relative">
      <Nav />
      <Hero />
      <Problem />
      <SectionDivider />
      <HowItWorks />
      <SectionDivider />
      <Architecture />
      <SectionDivider />
      <Voices />
      <SectionDivider />
      <Faq />
      <SectionDivider />
      <EarlyAccess />
      <Footer />
    </main>
  );
}

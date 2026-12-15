import Navbar from "@/components/layout/navbar";
import HeroSection from "@/components/portfolio/hero-section";
import AboutSection from "@/components/portfolio/about-section";
import SkillsSection from "@/components/portfolio/skills-section";
import ProjectsSection from "@/components/portfolio/projects-section";
import ExperienceSection from "@/components/portfolio/experience-section";
import ContactSection from "@/components/portfolio/contact-section";
import Footer from "@/components/layout/footer";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050914] text-white">
      {/* Background grid */}
      <div className="neon-grid pointer-events-none absolute inset-0 opacity-60" />

      {/* Navigation */}
      <Navbar />

      {/* Portfolio sections */}
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
import Header from "@/components/layout/Header";
import ScrollProgressBar from "@/components/landing/ScrollProgressBar";
import HeroSection from "@/components/landing/HeroSection";
import SolutionsSection from "@/components/landing/SolutionsSection";
import CalculatorTeaser from "@/components/landing/CalculatorTeaser";
import HowItWorks from "@/components/landing/HowItWorks";
import ProjectsSection from "@/components/landing/ProjectsSection";
import LandingPricingSection from "@/components/landing/LandingPricingSection";
import AboutSection from "@/components/landing/AboutSection";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <ScrollProgressBar />
      <Header />
      <main className="flex-1">
        <HeroSection />
        <SolutionsSection />
        <CalculatorTeaser />
        <HowItWorks />
        <ProjectsSection />
        <LandingPricingSection />
        <AboutSection />
      </main>
      
      <footer className="py-12 border-t border-black/10 bg-slate-100 text-slate-600 text-center">
        <div className="container mx-auto px-4">
          <h3 className="text-xl font-bold text-slate-900 mb-4">SolarX</h3>
          <p>Powering a cleaner tomorrow.</p>
          <div className="mt-8 pt-8 border-t border-black/10 text-sm flex justify-center gap-6">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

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
      
      <footer className="py-14 border-t border-slate-200/80 bg-slate-50/80 text-slate-600">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-200/60">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-lg shadow-md shadow-blue-500/20">
                S
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900">ApnaSolar</span>
                <span className="text-xs text-blue-600 font-semibold block -mt-1">Technologies</span>
              </div>
            </div>

            <p className="text-sm text-slate-500 text-center md:text-right max-w-md">
              Democratizing clean residential & commercial rooftop solar with AI precision modeling and MNRE subsidies.
            </p>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} ApnaSolar Technologies Inc. All rights reserved.</p>
            <div className="flex gap-6 font-medium">
              <a href="#solutions" className="hover:text-blue-600 transition-colors">Solutions</a>
              <a href="#calculator" className="hover:text-blue-600 transition-colors">Savings Calculator</a>
              <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
              <a href="#about" className="hover:text-blue-600 transition-colors">About</a>
              <a href="/book-survey" className="hover:text-blue-600 transition-colors">Book Survey</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

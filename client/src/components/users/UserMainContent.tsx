import HeroSection from "../home/HeroSection";
import UserQuickStatus from "../home/UserQuickStatus";
import ComprehensiveCare from "../home/ComprehensiveCare";
import AiDiagnosisShowcase from "../home/AiDiagnosisShowcase";
import DailyCareGuides from '../home/DailyCareGuides';
import NewsletterBanner from '../home/NewsletterBanner';

export default function UserMainContent() {
  return (
    <main className="bg-[#edfbf1] min-h-screen text-[#064e3b] font-['Be_Vietnam_Pro'] antialiased">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <HeroSection />
        <UserQuickStatus />
        <ComprehensiveCare />
        <AiDiagnosisShowcase />
        <DailyCareGuides />
        <NewsletterBanner />
      </div>
    </main>
  );
}

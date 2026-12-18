import { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ConnectAccountsSection from './components/ConnectAccountsSection';
import WorkingProcessSection from './components/WorkingProcessSection';
import AnalyticsDashboardSection from './components/AnalyticsDashboardSection';
import GrowthRoiCalculatorSection from './components/GrowthRoiCalculatorSection';
import InsightsSection from './components/InsightsSection';
import FeaturesSection from './components/FeaturesSection';
import FutureScopeSection from './components/FutureScopeSection';
import FeedbackFooterSection from './components/FeedbackFooterSection';
import { DEMO_PROFILES } from './data/demoAnalytics';

export default function App() {
  const [selectedProfileId, setSelectedProfileId] = useState(DEMO_PROFILES[0].id);

  return (
    <div className="min-h-screen bg-[#060914] text-[#E6ECFA]">
      <Navbar />
      <main>
        <HeroSection />
        <ConnectAccountsSection />
        <WorkingProcessSection />
        <AnalyticsDashboardSection
          selectedProfileId={selectedProfileId}
          onSelectProfileId={setSelectedProfileId}
        />
        <GrowthRoiCalculatorSection selectedProfileId={selectedProfileId} />
        <InsightsSection selectedProfileId={selectedProfileId} />
        <FeaturesSection />
        <FutureScopeSection />
      </main>
      <FeedbackFooterSection />
    </div>
  );
}

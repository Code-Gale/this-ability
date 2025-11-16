import Hero from '../components/Hero';
import MissionVision from '../components/MissionVision';
import CampaignCarousel from '../components/CampaignCarousel';
import AwarenessHighlights from '../components/AwarenessHighlights';
import ImpactStats from '../components/ImpactStats';
import Testimonials from '../components/Testimonials';
import NewsletterCTA from '../components/NewsletterCTA';

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <MissionVision />
      <CampaignCarousel />
      <AwarenessHighlights />
      <ImpactStats />
      <Testimonials />
      <NewsletterCTA />
    </div>
  );
}

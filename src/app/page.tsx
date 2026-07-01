import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { DestinationsSection } from '@/components/home/DestinationsSection';
import { FeaturedTripsSection } from '@/components/home/FeaturedTripsSection';
import { ParallaxSection } from '@/components/home/ParallaxSection';
import { WhyChooseUsSection } from '@/components/home/WhyChooseUsSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { FaqSection } from '@/components/home/FaqSection';
import { NewsletterSection } from '@/components/home/NewsletterSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <DestinationsSection />
      <FeaturedTripsSection />
      <ParallaxSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <FaqSection />
      <NewsletterSection />
    </>
  );
}

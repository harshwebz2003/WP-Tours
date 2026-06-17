import HeroSection from '@/components/home/HeroSection';
import StatsSection from '@/components/home/StatsSection';
import DestinationsSection from '@/components/home/DestinationsSection';
import PackagesSection from '@/components/home/PackagesSection';
import HotelsSection from '@/components/home/HotelsSection';
import MapSection from '@/components/home/MapSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import BlogPreviewSection from '@/components/home/BlogPreviewSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import FAQSection from '@/components/home/FAQSection';

export default function HomePage() {
  return (
    <div className="flex flex-col w-full bg-black overflow-x-hidden">
      {/* Cinematic Hero */}
      <HeroSection />

      {/* Counter Statistics */}
      <StatsSection />

      {/* Highlighted Destinations */}
      <DestinationsSection />

      {/* Curated Tour Packages */}
      <PackagesSection />

      {/* Handpicked Hotels */}
      <HotelsSection />

      {/* Vector Silhouette SVG Map */}
      <MapSection />

      {/* Global Client Testimonials */}
      <TestimonialsSection />

      {/* Latest Blog Post Previews */}
      <BlogPreviewSection />

      {/* Interactive FAQ Accordion */}
      <FAQSection />

      {/* Branded newsletter subscription */}
      <NewsletterSection />
    </div>
  );
}

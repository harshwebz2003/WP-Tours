import AIPlanner from '@/components/ai/AIPlanner';
import SectionTitle from '@/components/ui/SectionTitle';

export const metadata = {
  title: 'AI Travel Planner',
  description: 'Design your personalized Sri Lanka trip itinerary instantly using our advanced AI Travel Assistant.',
};

export default function AIPlannerPage() {
  return (
    <div className="py-16 bg-black min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="AI Travel Planner"
          subtitle="Generate a complete day-by-day bespoke itinerary tailored to your budget, duration, and interests in Sri Lanka."
        />
        <AIPlanner />
      </div>
    </div>
  );
}

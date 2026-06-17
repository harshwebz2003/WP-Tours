"use client";

import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '../ui/SectionTitle';
import DestinationCard from '../ui/DestinationCard';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Link } from '@/i18n/routing';

interface DestinationData {
  id: string;
  name: string;
  slug: string;
  region: string;
  heroImage: string;
  rating: number;
  reviewCount: number;
  ticketPrice: number;
}

// Fallback high-quality local data if API fails
const LOCAL_FALLBACK_DESTINATIONS: DestinationData[] = [
  {
    id: 'dest-sigiriya',
    name: 'Sigiriya Lion Rock',
    slug: 'sigiriya-lion-rock',
    region: 'Cultural Triangle',
    heroImage: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&q=80&w=800',
    rating: 4.8,
    reviewCount: 154,
    ticketPrice: 30,
  },
  {
    id: 'dest-ella',
    name: 'Ella Misty Hills',
    slug: 'ella-misty-hills',
    region: 'Central Highlands',
    heroImage: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&q=80&w=800',
    rating: 4.9,
    reviewCount: 210,
    ticketPrice: 0,
  },
  {
    id: 'dest-galle',
    name: 'Galle Dutch Fort',
    slug: 'galle-dutch-fort',
    region: 'Southern Province',
    heroImage: 'https://images.unsplash.com/photo-1563200729-1a980757271e?auto=format&fit=crop&q=80&w=800',
    rating: 4.7,
    reviewCount: 120,
    ticketPrice: 0,
  },
];

export default function DestinationsSection() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['featured-destinations'],
    queryFn: () => apiGet<{ destinations: DestinationData[] }>('/destinations/featured'),
    staleTime: 1000 * 60 * 10, // 10 mins cache
    retry: 1,
  });

  const destinations = response?.data?.destinations || LOCAL_FALLBACK_DESTINATIONS;

  return (
    <section className="relative py-24 bg-dark overflow-hidden">
      {/* Decorative ambient background lights */}
      <div className="absolute top-1/4 left-0 h-96 w-96 rounded-full bg-teal/5 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 h-96 w-96 rounded-full bg-gold/5 blur-[160px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12">
        <SectionTitle
          title="Featured Destinations"
          subtitle="Explore the breathtaking beauty of Sri Lanka — from ancient rock fortresses to misty highlands and historic coastal towns."
        />

        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-14">
            {/* Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
              {destinations.slice(0, 3).map((dest) => (
                <DestinationCard
                  key={dest.id}
                  id={dest.id}
                  name={dest.name}
                  slug={dest.slug}
                  region={dest.region}
                  heroImage={dest.heroImage}
                  rating={dest.rating}
                  reviewCount={dest.reviewCount}
                  ticketPrice={dest.ticketPrice}
                />
              ))}
            </div>

            {/* View all button */}
            <Link
              href="/destinations"
              className="glass-premium hover:bg-gold rounded-full px-8 py-3.5 text-sm font-semibold text-white hover:text-black tracking-wider uppercase border border-white/10 hover:border-gold transition-all duration-300"
            >
              View All Destinations
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

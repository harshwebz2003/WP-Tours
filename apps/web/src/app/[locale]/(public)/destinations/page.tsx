"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '@/components/ui/SectionTitle';
import DestinationCard from '@/components/ui/DestinationCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search } from 'lucide-react';

interface Destination {
  id: string;
  name: string;
  slug: string;
  region: string;
  heroImage: string;
  rating: number;
  reviewCount: number;
  ticketPrice: number;
}

const REGIONS = ['ALL', 'Cultural Triangle', 'Central Highlands', 'Southern Province', 'Northeast Coast'];

const LOCAL_FALLBACK: Destination[] = [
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

export default function DestinationsPage() {
  const [search, setSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState('ALL');

  const { data: response, isLoading } = useQuery({
    queryKey: ['all-destinations'],
    queryFn: () => apiGet<{ destinations: Destination[] }>('/destinations'),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const destinations = response?.data?.destinations || LOCAL_FALLBACK;

  const filtered = destinations.filter((dest) => {
    const matchesSearch = dest.name.toLowerCase().includes(search.toLowerCase()) ||
                          dest.description?.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = activeRegion === 'ALL' || dest.region === activeRegion;
    return matchesSearch && matchesRegion;
  }
  // Fallback map check to prevent crash if dest has no description in short array
  );

  return (
    <div className="bg-black py-12 min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="Explore Destinations"
          subtitle="Plan your journey across Sri Lanka's beautiful regions, ancient monuments and beaches."
        />

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-5 items-center justify-between mb-12 max-w-5xl mx-auto">
          {/* Search Box */}
          <div className="relative w-full md:max-w-xs">
            <input
              type="text"
              placeholder="Search destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 pl-11 text-xs text-white focus:outline-none focus:border-gold transition"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          </div>

          {/* Region Tabs */}
          <div className="flex flex-wrap gap-2 justify-center">
            {REGIONS.map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`rounded-full px-4.5 py-2 text-xs font-semibold tracking-wider transition ${
                  activeRegion === region
                    ? 'bg-gold text-black font-bold'
                    : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Grid display */}
        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filtered.map((dest) => (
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
            ) : (
              <div className="text-center py-20 text-gray-500 text-sm">
                No destinations match your search filters. Try using other keywords.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '@/components/ui/SectionTitle';
import HotelCard from '@/components/ui/HotelCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search } from 'lucide-react';

interface Hotel {
  id: string;
  name: string;
  slug: string;
  city: string;
  pricePerNight: number;
  stars: number;
  images: string[];
  rating: number;
  reviewCount: number;
}

const CITIES = ['ALL', 'Dambulla', 'Ella', 'Galle', 'Kandy', 'Colombo'];

const LOCAL_FALLBACK: Hotel[] = [
  {
    id: 'hotel-1',
    name: 'The Heritance Kandalama',
    slug: 'the-heritance-kandalama',
    city: 'Dambulla',
    pricePerNight: 220,
    stars: 5,
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800'],
    rating: 4.8,
    reviewCount: 92,
  },
  {
    id: 'hotel-2',
    name: '98 Acres Resort & Spa',
    slug: '98-acres-resort-and-spa',
    city: 'Ella',
    pricePerNight: 350,
    stars: 5,
    images: ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800'],
    rating: 4.9,
    reviewCount: 104,
  },
];

export default function HotelsPage() {
  const [search, setSearch] = useState('');
  const [activeCity, setActiveCity] = useState('ALL');
  const [starFilter, setStarFilter] = useState<number | 'ALL'>('ALL');

  const { data: response, isLoading } = useQuery({
    queryKey: ['all-hotels'],
    queryFn: () => apiGet<{ hotels: Hotel[] }>('/hotels'),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const hotels = response?.data?.hotels || LOCAL_FALLBACK;

  const filtered = hotels.filter((hotel) => {
    const matchesSearch = hotel.name.toLowerCase().includes(search.toLowerCase()) ||
                          hotel.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCity = activeCity === 'ALL' || hotel.city === activeCity;
    const matchesStars = starFilter === 'ALL' || hotel.stars === starFilter;
    return matchesSearch && matchesCity && matchesStars;
  });

  return (
    <div className="bg-black py-12 min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="Premium Hotels"
          subtitle="Explore handpicked luxury retreats, eco-lodges and beachside villas across Sri Lanka."
        />

        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row gap-6 items-center justify-between mb-12 max-w-5xl mx-auto bg-white/5 border border-white/5 rounded-3xl p-6">
          {/* Search */}
          <div className="relative w-full lg:max-w-xs">
            <input
              type="text"
              placeholder="Search hotel name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl bg-[#121212]/50 border border-white/10 px-4 py-3 pl-11 text-xs text-white focus:outline-none focus:border-gold transition"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          </div>

          {/* Star Filter Select */}
          <div className="flex flex-col gap-1.5 w-full lg:max-w-xs">
            <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Hotel Stars</label>
            <select
              value={starFilter}
              onChange={(e) => setStarFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
              className="w-full rounded-2xl bg-[#121212]/50 border border-white/10 px-4 py-3.5 text-xs text-white focus:outline-none focus:border-gold transition"
            >
              <option value="ALL">All Star Ratings</option>
              <option value="5">5 Star Luxury</option>
              <option value="4">4 Star Premium</option>
              <option value="3">3 Star Standard</option>
            </select>
          </div>

          {/* City Tabs */}
          <div className="flex flex-wrap gap-2 justify-center">
            {CITIES.map((city) => (
              <button
                key={city}
                onClick={() => setActiveCity(city)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition ${
                  activeCity === city
                    ? 'bg-gold text-black font-bold'
                    : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {city}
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
                {filtered.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    id={hotel.id}
                    name={hotel.name}
                    slug={hotel.slug}
                    city={hotel.city}
                    pricePerNight={hotel.pricePerNight}
                    stars={hotel.stars}
                    heroImage={hotel.images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'}
                    rating={hotel.rating}
                    reviewCount={hotel.reviewCount}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-gray-500 text-sm">
                No hotels match your filters. Try selecting a different city or star rating.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

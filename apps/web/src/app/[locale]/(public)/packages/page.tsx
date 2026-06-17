"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '@/components/ui/SectionTitle';
import PackageCard from '@/components/ui/PackageCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search } from 'lucide-react';

interface TourPackage {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  duration: number;
  images: string[];
  rating: number;
  reviewCount: number;
}

const CATEGORIES = ['ALL', 'LUXURY', 'WILDLIFE', 'SURFING', 'ADVENTURE', 'FAMILY'];

const LOCAL_FALLBACK: TourPackage[] = [
  {
    id: 'pkg-luxury',
    name: 'Sri Lanka Luxury Expedition',
    slug: 'sri-lanka-luxury-expedition',
    category: 'LUXURY',
    price: 1500,
    discountPrice: 1350,
    duration: 7,
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800'],
    rating: 4.9,
    reviewCount: 45,
  },
  {
    id: 'pkg-wildlife',
    name: 'Highlands & Wildlife Adventure',
    slug: 'highlands-and-wildlife-adventure',
    category: 'WILDLIFE',
    price: 850,
    discountPrice: null,
    duration: 5,
    images: ['https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800'],
    rating: 4.8,
    reviewCount: 32,
  },
  {
    id: 'pkg-surf',
    name: 'Budget Backpacking & Surfing',
    slug: 'budget-backpacking-and-surfing',
    category: 'SURFING',
    price: 380,
    discountPrice: 350,
    duration: 4,
    images: ['https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&q=80&w=800'],
    rating: 4.5,
    reviewCount: 18,
  },
];

export default function PackagesPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState(2000);

  const { data: response, isLoading } = useQuery({
    queryKey: ['all-packages'],
    queryFn: () => apiGet<{ packages: TourPackage[] }>('/packages'),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const packages = response?.data?.packages || LOCAL_FALLBACK;

  const filtered = packages.filter((pkg) => {
    const matchesSearch = pkg.name.toLowerCase().includes(search.toLowerCase()) ||
                          pkg.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'ALL' || pkg.category === activeCategory;
    const finalPrice = pkg.discountPrice || pkg.price;
    const matchesPrice = finalPrice <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <div className="bg-black py-12 min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="Tour Packages"
          subtitle="Discover curated tour itineraries designed by travel experts. From luxury tours to budget breaks."
        />

        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row gap-6 items-center justify-between mb-12 max-w-5xl mx-auto bg-white/5 border border-white/5 rounded-3xl p-6">
          {/* Search */}
          <div className="relative w-full lg:max-w-xs">
            <input
              type="text"
              placeholder="Search package..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl bg-[#121212]/50 border border-white/10 px-4 py-3 pl-11 text-xs text-white focus:outline-none focus:border-gold transition"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          </div>

          {/* Max Price Slider */}
          <div className="flex flex-col gap-1.5 w-full lg:max-w-xs">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-gray-400">Max Budget</span>
              <span className="text-gold font-mono">${maxPrice} USD</span>
            </div>
            <input
              type="range"
              min="200"
              max="3000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-gold bg-gray-800 rounded-lg h-1.5"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition ${
                  activeCategory === cat
                    ? 'bg-gold text-black font-bold'
                    : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {cat}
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
                {filtered.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    id={pkg.id}
                    name={pkg.name}
                    slug={pkg.slug}
                    category={pkg.category}
                    price={pkg.price}
                    discountPrice={pkg.discountPrice}
                    duration={pkg.duration}
                    heroImage={pkg.images[0] || 'https://images.unsplash.com/photo-1542856391-010fb87dcfed'}
                    rating={pkg.rating}
                    reviewCount={pkg.reviewCount}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-gray-500 text-sm">
                No tour packages match your filters. Try increasing your budget or changing categories.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

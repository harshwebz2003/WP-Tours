"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '../ui/SectionTitle';
import PackageCard from '../ui/PackageCard';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Link } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';

interface TourPackageData {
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

// Fallback high-quality local data if API fails
const LOCAL_FALLBACK_PACKAGES: TourPackageData[] = [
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

const CATEGORIES = ['ALL', 'LUXURY', 'WILDLIFE', 'SURFING', 'ADVENTURE', 'FAMILY'];

export default function PackagesSection() {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const { data: response, isLoading } = useQuery({
    queryKey: ['featured-packages'],
    queryFn: () => apiGet<{ packages: TourPackageData[] }>('/packages/featured'),
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const packages = response?.data?.packages || LOCAL_FALLBACK_PACKAGES;

  // Filter packages by active category tab
  const filteredPackages = activeCategory === 'ALL'
    ? packages
    : packages.filter(pkg => pkg.category === activeCategory);

  return (
    <section className="relative py-24 bg-[#0d0d0d] overflow-hidden">
      {/* Glow rings */}
      <div className="absolute top-1/2 left-1/4 h-80 w-80 rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12">
        <SectionTitle
          title="Trending Tour Packages"
          subtitle="Handcrafted luxury itineraries designed to provide maximum comfort, adventure and cultural immersion in Sri Lanka."
        />

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative rounded-full px-5 py-2 text-xs font-semibold tracking-wider transition-all duration-300 ${
                activeCategory === cat
                  ? 'text-black bg-gold font-bold'
                  : 'text-gray-400 glass border border-white/5 hover:text-white hover:border-white/10'
              }`}
            >
              {activeCategory === cat && (
                <motion.div
                  layoutId="activeTabGlow"
                  className="absolute inset-0 rounded-full bg-gold -z-10 shadow-lg shadow-gold/20"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              {cat}
            </button>
          ))}
        </div>

        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-14">
            {/* Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
              <AnimatePresence mode="popLayout">
                {filteredPackages.map((pkg) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    key={pkg.id}
                  >
                    <PackageCard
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
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* View all button */}
            <Link
              href="/packages"
              className="glass-premium hover:bg-gold rounded-full px-8 py-3.5 text-sm font-semibold text-white hover:text-black tracking-wider uppercase border border-white/10 hover:border-gold transition-all duration-300"
            >
              View All Tour Packages
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

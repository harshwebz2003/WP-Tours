"use client";

import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '../ui/SectionTitle';
import HotelCard from '../ui/HotelCard';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Link } from '@/i18n/routing';

interface HotelData {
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

// Fallback high-quality local data if API fails
const LOCAL_FALLBACK_HOTELS: HotelData[] = [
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

export default function HotelsSection() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['featured-hotels'],
    queryFn: () => apiGet<{ hotels: HotelData[] }>('/hotels/featured'),
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const hotels = response?.data?.hotels || LOCAL_FALLBACK_HOTELS;

  return (
    <section className="relative py-24 bg-dark overflow-hidden">
      <div className="absolute top-1/4 right-0 h-96 w-96 rounded-full bg-teal/5 blur-[160px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12">
        <SectionTitle
          title="Handpicked Luxury Hotels"
          subtitle="Experience authentic Sri Lankan hospitality in our curated selection of 5-star boutique hotels, jungle retreats and beach resorts."
        />

        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-14">
            {/* Grid of hotels */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
              {hotels.slice(0, 3).map((hotel) => (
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

            {/* View all button */}
            <Link
              href="/hotels"
              className="glass-premium hover:bg-gold rounded-full px-8 py-3.5 text-sm font-semibold text-white hover:text-black tracking-wider uppercase border border-white/10 hover:border-gold transition-all duration-300"
            >
              View All Hotels
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

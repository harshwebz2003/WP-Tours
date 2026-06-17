"use client";

import { motion } from 'framer-motion';
import { Heart, Calendar, Compass } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useWishlist } from '@/hooks/useWishlist';
import StarRating from './StarRating';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface PackageCardProps {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  duration: number;
  heroImage: string;
  rating: number;
  reviewCount: number;
  className?: string;
}

export default function PackageCard({
  id,
  name,
  slug,
  category,
  price,
  discountPrice,
  duration,
  heroImage,
  rating,
  reviewCount,
  className,
}: PackageCardProps) {
  const { toggle, isInWishlist } = useWishlist();
  const saved = isInWishlist('package', id);

  const finalPrice = discountPrice || price;
  const hasDiscount = discountPrice && discountPrice < price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl bg-dark border border-white/5 shadow-glass-md transition-all duration-300 hover:border-gold/20",
        className
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={heroImage}
          alt={name}
          fill
          sizes="(max-w-768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        {/* Gradient Top/Bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-black/30" />

        {/* Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <span className="glass-premium rounded-full px-3 py-1 text-[10px] font-semibold text-gold tracking-widest border border-white/10 uppercase">
            {category}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle('package', id);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#121212]/50 backdrop-blur-md border border-white/10 text-white transition-all duration-300 hover:bg-gold/20 hover:border-gold"
          >
            <Heart
              size={16}
              className={cn(
                "transition-all duration-300",
                saved ? "fill-gold text-gold scale-110" : "text-white"
              )}
            />
          </button>
        </div>

        {/* Floating duration */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-[#121212]/70 backdrop-blur-md px-3.5 py-1.5 border border-white/10">
          <Calendar size={13} className="text-teal" />
          <span className="text-xs font-semibold text-white">
            {duration} {duration === 1 ? 'Day' : 'Days'}
          </span>
        </div>
      </div>

      {/* Content Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 mb-2">
          <StarRating rating={rating} count={reviewCount} size={13} />
        </div>

        <h3 className="font-playfair text-lg md:text-xl font-bold text-white mb-3 leading-snug group-hover:text-gold transition-colors duration-300 line-clamp-2">
          {name}
        </h3>

        {/* Pricing & CTA */}
        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-gray-500 tracking-wider">Per Person</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-teal">${finalPrice}</span>
              {hasDiscount && (
                <span className="text-xs text-gray-500 line-through">${price}</span>
              )}
            </div>
          </div>

          <Link
            href={`/packages/${slug}`}
            className="flex items-center gap-1.5 rounded-2xl bg-gold/10 hover:bg-gold px-4 py-2.5 text-xs font-semibold text-gold hover:text-[#0d0d0d] transition-all duration-300 border border-gold/20"
          >
            <Compass size={14} />
            View Tour
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

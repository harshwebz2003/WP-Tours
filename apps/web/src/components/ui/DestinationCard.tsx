"use client";

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useWishlist } from '@/hooks/useWishlist';
import StarRating from './StarRating';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface DestinationCardProps {
  id: string;
  name: string;
  slug: string;
  region: string;
  heroImage: string;
  rating: number;
  reviewCount: number;
  ticketPrice: number;
  className?: string;
}

export default function DestinationCard({
  id,
  name,
  slug,
  region,
  heroImage,
  rating,
  reviewCount,
  ticketPrice,
  className,
}: DestinationCardProps) {
  const { toggle, isInWishlist } = useWishlist();
  const saved = isInWishlist('destination', id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-dark border border-white/5 shadow-glass-md transition-all duration-300",
        className
      )}
    >
      {/* 3D Tilt Wrapper */}
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {/* Cover Image */}
        <Image
          src={heroImage}
          alt={name}
          fill
          sizes="(max-w-768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-black/40 to-transparent" />

        {/* Floating Top Elements */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <span className="glass-premium rounded-full px-3.5 py-1 text-xs font-semibold text-teal tracking-wide border border-white/10 uppercase">
            {region}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle('destination', id);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#121212]/50 backdrop-blur-md border border-white/10 text-white transition-all duration-300 hover:bg-gold/20 hover:border-gold"
          >
            <Heart
              size={18}
              className={cn(
                "transition-all duration-300",
                saved ? "fill-gold text-gold scale-110" : "text-white"
              )}
            />
          </button>
        </div>

        {/* Bottom Details Content */}
        <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-2 z-10">
          <h3 className="font-playfair text-xl md:text-2xl font-bold text-white group-hover:text-gold transition-colors duration-300">
            {name}
          </h3>

          <div className="flex items-center justify-between">
            <StarRating rating={rating} count={reviewCount} size={14} />
            <span className="font-inter text-sm font-semibold text-white">
              {ticketPrice === 0 ? (
                <span className="text-teal uppercase font-bold text-xs tracking-wider">Free Entry</span>
              ) : (
                `$${ticketPrice} USD`
              )}
            </span>
          </div>

          {/* Interactive Button overlaying hover */}
          <Link
            href={`/destinations/${slug}`}
            className="mt-3 flex items-center justify-center rounded-2xl bg-gold py-2.5 text-center text-sm font-semibold text-[#0d0d0d] opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-white"
          >
            Explore Destination
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

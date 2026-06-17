"use client";

import { motion } from 'framer-motion';
import StarRating from './StarRating';
import Image from 'next/image';

interface ReviewUser {
  name: string;
  avatar?: string | null;
}

interface ReviewCardProps {
  user?: ReviewUser;
  rating: number;
  title?: string | null;
  comment: string;
  images: string[];
  createdAt: string | Date;
}

export default function ReviewCard({
  user,
  rating,
  title,
  comment,
  images = [],
  createdAt,
}: ReviewCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-3xl p-6 border border-white/5 shadow-glass-sm flex flex-col gap-4"
    >
      {/* Header (User details, date, rating) */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/10 bg-gray-800">
            {user?.avatar ? (
              <Image
                src={user.avatar}
                alt={user.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-teal/20 text-teal text-sm font-bold uppercase">
                {user?.name ? user.name[0] : 'U'}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <span className="font-semibold text-white text-sm">
              {user?.name || 'Verified Traveler'}
            </span>
            <span className="text-xs text-gray-500">{formattedDate}</span>
          </div>
        </div>

        <StarRating rating={rating} size={14} />
      </div>

      {/* Review content */}
      <div className="flex flex-col gap-1.5">
        {title && (
          <h4 className="font-playfair font-bold text-white text-base">
            {title}
          </h4>
        )}
        <p className="font-inter text-sm text-gray-300 leading-relaxed font-light">
          {comment}
        </p>
      </div>

      {/* Images gallery (optional) */}
      {images && images.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="relative h-14 w-20 overflow-hidden rounded-xl border border-white/5 cursor-pointer hover:border-gold/30 transition-all"
            >
              <Image
                src={img}
                alt={`Review attachment ${idx + 1}`}
                fill
                className="object-cover hover:scale-105 transition-transform"
              />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

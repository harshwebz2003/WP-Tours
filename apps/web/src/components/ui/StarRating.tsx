"use client";

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  count?: number;
  interactive?: boolean;
  size?: number;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export default function StarRating({
  rating,
  count,
  interactive = false,
  size = 18,
  onRatingChange,
  className,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const handleStarClick = (value: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value: number) => {
    if (interactive) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(null);
    }
  };

  const currentRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((starValue) => {
          const filled = starValue <= currentRating;
          return (
            <Star
              key={starValue}
              size={size}
              onClick={() => handleStarClick(starValue)}
              onMouseEnter={() => handleMouseEnter(starValue)}
              onMouseLeave={handleMouseLeave}
              className={cn(
                "transition-all duration-150",
                interactive ? "cursor-pointer hover:scale-110" : "pointer-events-none",
                filled
                  ? "fill-gold text-gold"
                  : "text-gray-600 fill-transparent"
              )}
            />
          );
        })}
      </div>
      
      {count !== undefined && count > 0 && (
        <span className="text-xs text-gray-400 font-inter ml-1.5">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
}

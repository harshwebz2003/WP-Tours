"use client";

import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export default function LoadingSpinner({
  size = 'md',
  fullPage = false,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-12 w-12 border-3',
    lg: 'h-20 w-20 border-4',
  };

  const spinner = (
    <div className="relative flex items-center justify-center">
      {/* Outer Glow Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
        className={`${sizeClasses[size]} rounded-full border-t-gold border-r-transparent border-b-teal border-l-transparent`}
      />
      {/* Center glowing dot */}
      <div className={`absolute rounded-full bg-gold/50 blur-sm ${
        size === 'sm' ? 'h-2 w-2' : size === 'md' ? 'h-4 w-4' : 'h-8 w-8'
      }`} />
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
        <div className="flex flex-col items-center gap-4">
          {spinner}
          <p className="font-playfair text-gold text-lg tracking-widest animate-pulse font-medium">
            WP TOURS & TRAVELS
          </p>
        </div>
      </div>
    );
  }

  return spinner;
}

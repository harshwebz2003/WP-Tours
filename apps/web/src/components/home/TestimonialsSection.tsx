"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import SectionTitle from '../ui/SectionTitle';

interface Testimonial {
  name: string;
  country: string;
  flag: string;
  rating: number;
  text: string;
  role: string;
  avatar: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Emma Watson",
    country: "United Kingdom",
    flag: "🇬🇧",
    rating: 5,
    role: "Adventure Traveler",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
    text: "We booked our 10-day Sri Lanka family tour with WP Tours & Travels. The service was exceptional! The driver was extremely safe, friendly, and knowledgeable. Climbing Sigiriya Lion Rock and exploring the Ella tea fields was an absolute dream. High standards of safety and comfort throughout."
  },
  {
    name: "Alexander Müller",
    country: "Germany",
    flag: "🇩🇪",
    rating: 5,
    role: "Luxury Explorer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
    text: "Top-notch luxury travel experience in Sri Lanka. The hotels booked by WP Tours were stunning, especially Heritance Kandalama. The transport was clean, spacious, and premium. Our private guide went out of his way to arrange authentic local experiences. Recommended 100%!"
  },
  {
    name: "Yuki Sato",
    country: "Japan",
    flag: "🇯🇵",
    rating: 5,
    role: "Cultural Enthusiast",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    text: "The AI Travel Planner draft was very helpful, and the Galle office customized it perfectly for us. Sri Lanka's culture is rich and wonderful. Visiting Kandy Temple of the Tooth and walking Galle Fort ramparts at sunset was unforgettable. Excellent communication via WhatsApp!"
  }
];

export default function TestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000); // 6s auto slide
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setActiveIdx((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const active = TESTIMONIALS[activeIdx];

  return (
    <section className="relative py-24 bg-dark overflow-hidden">
      {/* Decorative colored glow spheres */}
      <div className="absolute top-10 left-10 h-72 w-72 rounded-full bg-teal/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12 max-w-4xl">
        <SectionTitle
          title="What Our Guests Say"
          subtitle="Read real reviews from global travelers who experienced the magic of Sri Lanka with WP Tours & Travels."
        />

        {/* Carousel Container */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="glass rounded-3xl p-8 md:p-12 border border-white/5 shadow-glass-lg text-center flex flex-col items-center gap-6"
            >
              {/* Quote Mark */}
              <Quote className="text-gold opacity-20 h-10 w-10" />

              {/* Testimonial Text */}
              <p className="font-playfair text-lg md:text-xl italic text-gray-200 leading-relaxed font-light">
                "{active.text}"
              </p>

              {/* Rating */}
              <div className="flex gap-1 justify-center">
                {Array.from({ length: active.rating }).map((_, i) => (
                  <Star key={i} size={15} className="fill-gold text-gold" />
                ))}
              </div>

              {/* User Bio */}
              <div className="flex items-center gap-4 mt-4">
                <img
                  src={active.avatar}
                  alt={active.name}
                  className="h-14 w-14 rounded-full object-cover border border-white/10"
                />
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-white font-inter text-base flex items-center gap-1.5">
                    {active.name} <span className="text-sm">{active.flag}</span>
                  </span>
                  <span className="text-xs text-teal font-medium tracking-wide">
                    {active.role} • {active.country}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center gap-4 mt-8">
            <button
              onClick={handlePrev}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 hover:bg-gold/20 text-white hover:text-gold border border-white/10 hover:border-gold transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    activeIdx === i ? 'w-6 bg-gold' : 'w-2.5 bg-gray-600'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 hover:bg-gold/20 text-white hover:text-gold border border-white/10 hover:border-gold transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

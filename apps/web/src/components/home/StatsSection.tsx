"use client";

import { motion } from 'framer-motion';
import { Users, MapPin, Compass, ShieldCheck, Star } from 'lucide-react';

const STATS_ITEMS = [
  {
    icon: <Users className="text-gold" size={24} />,
    value: "500+",
    label: "Happy Travelers",
    description: "Global standard satisfaction"
  },
  {
    icon: <MapPin className="text-teal" size={24} />,
    value: "10+",
    label: "Destinations",
    description: "Covering Sri Lanka's finest"
  },
  {
    icon: <Compass className="text-gold" size={24} />,
    value: "8+",
    label: "Tour Types",
    description: "From luxury to adventure"
  },
  {
    icon: <ShieldCheck className="text-teal" size={24} />,
    value: "24/7",
    label: "Active Support",
    description: "Always open, safe & secure"
  },
  {
    icon: <Star className="text-gold" size={24} />,
    value: "5.0",
    label: "Average Rating",
    description: "Highly rated on TripAdvisor"
  }
];

export default function StatsSection() {
  return (
    <section className="relative bg-dark py-16 border-y border-white/5">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
          {STATS_ITEMS.map((item, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              key={idx}
              className="flex flex-col items-center text-center p-4 rounded-3xl glass-premium border border-white/5"
            >
              {/* Icon Container */}
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 mb-3">
                {item.icon}
              </div>

              {/* Stat Value */}
              <span className="font-playfair text-3xl md:text-4xl font-extrabold text-white mb-1 tracking-tight">
                {item.value}
              </span>

              {/* Labels */}
              <span className="font-inter text-sm font-semibold text-gold mb-1">
                {item.label}
              </span>
              <span className="font-inter text-xs text-gray-500 font-light">
                {item.description}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

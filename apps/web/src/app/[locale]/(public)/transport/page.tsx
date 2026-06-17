"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '@/components/ui/SectionTitle';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Car, Users, Check, MessageSquare } from 'lucide-react';
import { generateWhatsAppLink } from '@/lib/utils';
import { motion } from 'framer-motion';

interface Vehicle {
  id: string;
  type: 'CAR' | 'VAN' | 'BUS' | 'TUKTUK' | 'AIRPORT_PICKUP' | 'DRIVER';
  name: string;
  description: string;
  pricePerDay: number;
  capacity: number;
  features: string[];
  image: string;
}

const LOCAL_FALLBACK: Vehicle[] = [
  {
    id: 'trans-car',
    type: 'CAR',
    name: 'Toyota Axio / Allion (Premium Sedan)',
    description: 'Perfect for couples or small families traveling between cities in premium air-conditioned comfort.',
    pricePerDay: 45,
    capacity: 3,
    features: ['AC Climate Control', 'GPS Navigation', 'USB Phone Charging', 'English-Speaking Driver'],
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'trans-van',
    type: 'VAN',
    name: 'Toyota KDH Luxury (High Roof)',
    description: 'Extremely popular option for larger families and groups. Offers premium reclining seats and lots of luggage space.',
    pricePerDay: 75,
    capacity: 9,
    features: ['Dual Zone AC', 'Reclining Comfort Seats', 'Roof Luggage Rack', 'Cooler Box', 'Free Board Wi-Fi'],
    image: 'https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'trans-tuk',
    type: 'TUKTUK',
    name: 'Sri Lankan Tuk-Tuk (Three Wheeler)',
    description: 'Enjoy the ultimate authentic Sri Lankan experience. Fun, open-air commute suitable for short day trips or coastal rides.',
    pricePerDay: 15,
    capacity: 3,
    features: ['Open-Air Cabin', 'Local Expert Driver', 'Bluetooth Travel Speaker', 'Rain Protection Covers'],
    image: 'https://images.unsplash.com/photo-1566847438217-76e82d383f84?auto=format&fit=crop&q=80&w=800',
  }
];

export default function TransportPage() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['all-transport'],
    queryFn: () => apiGet<{ transports: Vehicle[] }>('/transport'),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const vehicles = response?.data?.transports || LOCAL_FALLBACK;

  return (
    <div className="bg-black py-12 min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="Vehicle Fleet & Hire"
          subtitle="Hire private AC vehicles with professional English-speaking drivers. Clean, comfortable and safe travel across Sri Lanka."
        />

        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vehicles.map((v, idx) => {
              const waMessage = `Hello WP Tours & Travels! I would like to inquire about booking the ${v.name} vehicle starting at $${v.pricePerDay} per day.`;
              const waLink = generateWhatsAppLink(waMessage);

              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  key={v.id}
                  className="group flex flex-col rounded-3xl overflow-hidden bg-dark border border-white/5 shadow-glass-md hover:border-gold/20 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={v.image}
                      alt={v.name}
                      className="object-cover h-full w-full transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent" />

                    {/* Capacity Badge */}
                    <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-[#121212]/70 backdrop-blur-md px-3.5 py-1.5 border border-white/10">
                      <Users size={12} className="text-teal" />
                      <span className="text-xs font-semibold text-white">Up to {v.capacity} Pax</span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col p-5 gap-3.5">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-gold tracking-widest uppercase">{v.type} HIRE</span>
                      <h3 className="font-playfair text-lg font-bold text-white group-hover:text-gold transition-colors line-clamp-1">
                        {v.name}
                      </h3>
                      <p className="font-inter text-xs text-gray-400 font-light leading-relaxed line-clamp-2">
                        {v.description}
                      </p>
                    </div>

                    {/* Features list */}
                    <div className="flex flex-col gap-1.5 border-t border-white/5 pt-3.5">
                      {v.features.slice(0, 3).map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                          <Check size={12} className="text-teal shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Price & Booking Button */}
                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-gray-500 tracking-wider">Daily Rate</span>
                        <span className="text-lg font-bold text-teal">${v.pricePerDay} USD</span>
                      </div>

                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-2xl bg-gold/10 hover:bg-gold px-4 py-2.5 text-xs font-semibold text-gold hover:text-black transition-all duration-300 border border-gold/20 flex items-center gap-1.5"
                      >
                        <MessageSquare size={13} />
                        Book Fleet
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

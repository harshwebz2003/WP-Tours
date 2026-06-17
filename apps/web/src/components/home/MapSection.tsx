"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Compass, Star, Navigation } from 'lucide-react';
import SectionTitle from '../ui/SectionTitle';
import { Link } from '@/i18n/routing';

interface MapDestination {
  name: string;
  slug: string;
  x: string; // percentage for SVG
  y: string; // percentage for SVG
  description: string;
  rating: number;
  highlight: string;
}

const MAP_DESTINATIONS: MapDestination[] = [
  {
    name: "Sigiriya Rock",
    slug: "sigiriya-lion-rock",
    x: "52%",
    y: "40%",
    description: "Ancient fortress palace built on a massive 180m column of rock.",
    rating: 4.8,
    highlight: "8th Wonder of Ancient World"
  },
  {
    name: "Kandy Sacred City",
    slug: "kandy-sacred-city",
    x: "53%",
    y: "53%",
    description: "Nestled in hills, home of the sacred Temple of the Tooth Relic.",
    rating: 4.6,
    highlight: "Kandyan Heritage"
  },
  {
    name: "Ella Highlands",
    slug: "ella-misty-hills",
    x: "60%",
    y: "65%",
    description: "Misty mountain town famous for Nine Arch Bridge & tea estates.",
    rating: 4.9,
    highlight: "Hiking & Tea Trails"
  },
  {
    name: "Galle Dutch Fort",
    slug: "galle-dutch-fort",
    x: "38%",
    y: "85%",
    description: "Historic fortified colonial city surrounded by the Indian Ocean.",
    rating: 4.7,
    highlight: "Colonial Dutch Architecture"
  },
  {
    name: "Yala Wilderness",
    slug: "yala-national-park",
    x: "68%",
    y: "76%",
    description: "Wildlife sanctuary with the highest density of leopards globally.",
    rating: 4.6,
    highlight: "Leopard Safari Excursions"
  },
  {
    name: "Mirissa Sandy Bay",
    slug: "mirissa-beach",
    x: "48%",
    y: "88%",
    description: "Tropical beach famous for whale watching and surf breaks.",
    rating: 4.5,
    highlight: "Blue Whale Cruises & Surf"
  }
];

export default function MapSection() {
  const [hoveredDest, setHoveredDest] = useState<MapDestination | null>(null);
  const [selectedDest, setSelectedDest] = useState<MapDestination | null>(MAP_DESTINATIONS[0]);

  return (
    <section className="relative py-24 bg-dark overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute top-1/2 left-0 h-96 w-96 rounded-full bg-teal/5 blur-[160px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12">
        <SectionTitle
          title="Interactive Map of Sri Lanka"
          subtitle="Explore the geographical highlights of Sri Lanka. Hover or click markers to explore tour itineraries."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-5xl mx-auto">
          {/* SVG Map Section */}
          <div className="lg:col-span-7 flex justify-center relative bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 shadow-glass-md aspect-[4/5] max-h-[600px]">
            {/* Sri Lanka Silhouette SVG Map Background */}
            <svg
              viewBox="0 0 400 500"
              className="w-full h-full max-w-md fill-[#121212] stroke-white/10 stroke-[1.5px]"
            >
              {/* Silhouette Path of Sri Lanka */}
              <path
                d="M 180,40 C 190,42 200,43 205,48 C 215,55 220,65 225,75 C 230,85 235,95 240,105 C 248,120 255,135 260,150 C 265,165 268,180 270,195 C 272,210 275,225 278,240 C 282,260 285,280 283,300 C 281,320 275,340 268,360 C 260,380 250,400 238,420 C 230,430 220,440 208,448 C 195,455 180,457 165,455 C 150,453 135,445 125,435 C 115,425 110,410 105,395 C 98,375 92,355 88,335 C 84,315 82,295 82,275 C 82,255 85,235 88,215 C 92,195 98,175 105,155 C 112,135 120,115 130,95 C 140,75 150,55 165,45 Z"
                className="fill-[#1a1a2e]/60 transition duration-500 hover:fill-teal/5"
              />

              {/* Grid Lines for GPS appearance */}
              <line x1="0" y1="100" x2="400" y2="100" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="0" y1="200" x2="400" y2="200" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="0" y1="300" x2="400" y2="300" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="0" y1="400" x2="400" y2="400" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="100" y1="0" x2="100" y2="500" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="200" y1="0" x2="200" y2="500" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
              <line x1="300" y1="0" x2="300" y2="500" stroke="white" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
            </svg>

            {/* Glowing Destination Markers */}
            {MAP_DESTINATIONS.map((dest, i) => {
              const isSelected = selectedDest?.slug === dest.slug;
              const isHovered = hoveredDest?.slug === dest.slug;
              return (
                <button
                  key={i}
                  style={{ left: dest.x, top: dest.y }}
                  onMouseEnter={() => setHoveredDest(dest)}
                  onMouseLeave={() => setHoveredDest(null)}
                  onClick={() => setSelectedDest(dest)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 flex items-center justify-center"
                >
                  {/* Outer Ripple Effect */}
                  {(isSelected || isHovered) && (
                    <motion.span
                      layoutId="mapRipple"
                      className="absolute h-8 w-8 rounded-full bg-gold/30 border border-gold/50"
                      animate={{ scale: [1, 1.8], opacity: [0.8, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                    />
                  )}
                  {/* Inner glowing dot */}
                  <span
                    className={`h-4.5 w-4.5 rounded-full border-2 transition-all duration-300 ${
                      isSelected
                        ? 'bg-gold border-white scale-110 shadow-lg shadow-gold'
                        : 'bg-teal border-[#0d0d0d] hover:bg-gold hover:border-white shadow-md'
                    }`}
                  />
                  {/* Hover Tooltip Label */}
                  <span className="absolute left-6 whitespace-nowrap rounded-md bg-[#121212] border border-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition duration-300 shadow-md">
                    {dest.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Details Sidebar panel */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {selectedDest && (
                <motion.div
                  key={selectedDest.slug}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  className="glass-premium rounded-3xl p-8 border border-white/10 shadow-glass-lg flex flex-col gap-5"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-gold tracking-widest uppercase">
                    <Navigation size={13} className="text-gold" />
                    {selectedDest.highlight}
                  </span>

                  <h3 className="font-playfair text-2xl md:text-3xl font-bold text-white">
                    {selectedDest.name}
                  </h3>

                  <p className="font-inter text-sm text-gray-400 font-light leading-relaxed">
                    {selectedDest.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star size={14} className="fill-gold text-gold" />
                      <span className="text-sm font-semibold text-white">
                        {selectedDest.rating}
                      </span>
                    </div>

                    <Link
                      href={`/destinations/${selectedDest.slug}`}
                      className="flex items-center gap-1.5 rounded-2xl bg-gold px-4 py-2.5 text-xs font-semibold text-[#0d0d0d] hover:bg-white transition duration-300 shadow-md"
                    >
                      <Compass size={14} />
                      Explore Tours
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

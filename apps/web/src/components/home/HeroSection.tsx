"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, MapPin, Calendar, Users, ChevronDown, Sparkles, Play } from "lucide-react";
import Link from "next/link";

const HERO_STATS = [
  { value: "500+", label: "Happy Travelers" },
  { value: "10+", label: "Destinations" },
  { value: "24/7", label: "Support" },
  { value: "5★", label: "Rated Service" },
];

const TYPEWRITER_PHRASES = [
  "Discover the Pearl of the Indian Ocean",
  "Explore Ancient Kingdoms of Sri Lanka",
  "Journey Through Misty Tea Highlands",
  "Unwind on Golden Sri Lankan Beaches",
];

function useTypewriter(phrases: string[], speed = 60, pause = 2000) {
  const [text, setText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex];
    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (charIndex < current.length) {
            setText(current.substring(0, charIndex + 1));
            setCharIndex((c) => c + 1);
          } else {
            setTimeout(() => setIsDeleting(true), pause);
          }
        } else {
          if (charIndex > 0) {
            setText(current.substring(0, charIndex - 1));
            setCharIndex((c) => c - 1);
          } else {
            setIsDeleting(false);
            setPhraseIndex((i) => (i + 1) % phrases.length);
          }
        }
      },
      isDeleting ? speed / 2 : speed
    );
    return () => clearTimeout(timeout);
  }, [text, charIndex, isDeleting, phraseIndex, phrases, speed, pause]);

  return text;
}

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const heroText = useTypewriter(TYPEWRITER_PHRASES);

  const [searchData, setSearchData] = useState({
    destination: "",
    dates: "",
    guests: "2 Adults",
  });

  const DESTINATIONS = [
    "Sigiriya",
    "Ella",
    "Kandy",
    "Galle",
    "Mirissa Beach",
    "Yala National Park",
    "Nuwara Eliya",
    "Trincomalee",
    "Dambulla",
    "Polonnaruwa",
  ];

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
    >
      {/* ====== VIDEO / IMAGE BACKGROUND ====== */}
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        {/* Fallback gradient + image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1588598198321-9735fd52015a?w=1920&q=80')",
          }}
        />
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-dark/90" />
        {/* Additional atmospheric layers */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy/30 via-transparent to-navy/30" />
      </motion.div>

      {/* ====== ANIMATED PARTICLES ====== */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-gold-400"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.6 + 0.2,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 4 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 4,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <motion.div
        style={{ opacity }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 pb-16"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full glass border border-gold-400/30 mb-8"
        >
          <Sparkles size={14} className="text-gold-400" />
          <span className="text-sm font-medium text-gold-400 font-cormorant tracking-wider">
            Premium Sri Lanka Travel Experience
          </span>
          <Sparkles size={14} className="text-gold-400" />
        </motion.div>

        {/* Main Headline — Typewriter */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="font-playfair text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-tight mb-6"
        >
          <span className="block">{heroText}</span>
          <span className="inline-block w-0.5 h-[1em] bg-gold-400 ml-1 animate-blink-cursor align-middle" />
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="font-cormorant text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed"
        >
          From misty mountain highlands to ancient rock fortresses and pristine tropical beaches —
          WP Tours & Travels crafts extraordinary journeys across the Island of Wonder.
        </motion.p>

        {/* ====== SEARCH BAR ====== */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.9 }}
          className="max-w-4xl mx-auto mb-10"
        >
          <div className="glass rounded-2xl p-3 border border-white/15 shadow-glass-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              {/* Destination */}
              <div className="relative group">
                <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer">
                  <MapPin size={18} className="text-gold-400 shrink-0" />
                  <div className="flex-1 text-left">
                    <p className="text-xs text-gray-400 leading-none mb-1">Destination</p>
                    <select
                      value={searchData.destination}
                      onChange={(e) => setSearchData({ ...searchData, destination: e.target.value })}
                      className="w-full bg-transparent text-sm text-white font-medium outline-none cursor-pointer"
                    >
                      <option value="" className="bg-dark text-white">Where to go?</option>
                      {DESTINATIONS.map((d) => (
                        <option key={d} value={d} className="bg-dark text-white">{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer">
                <Calendar size={18} className="text-gold-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-400 leading-none mb-1">Travel Dates</p>
                  <input
                    type="date"
                    value={searchData.dates}
                    onChange={(e) => setSearchData({ ...searchData, dates: e.target.value })}
                    className="w-full bg-transparent text-sm text-white font-medium outline-none cursor-pointer"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>

              {/* Guests */}
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer">
                <Users size={18} className="text-gold-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-400 leading-none mb-1">Travelers</p>
                  <select
                    value={searchData.guests}
                    onChange={(e) => setSearchData({ ...searchData, guests: e.target.value })}
                    className="w-full bg-transparent text-sm text-white font-medium outline-none cursor-pointer"
                  >
                    {["1 Adult", "2 Adults", "3 Adults", "4 Adults", "2 Adults + 1 Child", "2 Adults + 2 Children", "Group (5+)"].map((g) => (
                      <option key={g} value={g} className="bg-dark text-white">{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search Button */}
              <Link
                href={`/packages?destination=${searchData.destination}&dates=${searchData.dates}&guests=${searchData.guests}`}
                className="btn-gold flex items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-sm"
              >
                <Search size={16} />
                Search Packages
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ====== CTA BUTTONS ====== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14"
        >
          <Link href="/packages" className="btn-gold flex items-center gap-2 text-sm">
            <MapPin size={16} />
            Explore All Packages
          </Link>
          <Link href="/ai-planner" className="btn-glass flex items-center gap-2 text-sm">
            <Sparkles size={16} />
            AI Travel Planner
          </Link>
          <button className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors">
            <div className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center hover:border-gold-400 transition-colors">
              <Play size={14} fill="currentColor" />
            </div>
            Watch Our Story
          </button>
        </motion.div>

        {/* ====== STATS BADGES ====== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.3 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          {HERO_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.4 + i * 0.1 }}
              className="glass rounded-2xl px-5 py-3 flex items-center gap-3 border border-gold-400/20"
            >
              <span className="font-playfair font-bold text-xl text-gold-400">{stat.value}</span>
              <span className="text-xs text-gray-400 font-medium">{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* ====== SCROLL INDICATOR ====== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-gray-400 tracking-widest uppercase font-inter">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-6 h-10 rounded-full border border-white/30 flex items-start justify-center pt-2"
        >
          <div className="w-1 h-3 rounded-full bg-gold-400" />
        </motion.div>
        <ChevronDown size={16} className="text-gray-500 animate-bounce" />
      </motion.div>
    </section>
  );
}

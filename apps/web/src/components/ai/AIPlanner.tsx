"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Compass, Check, Calendar, HelpCircle, DollarSign } from 'lucide-react';
import { apiPost } from '@/lib/api';
import StarRating from '../ui/StarRating';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Link } from '@/i18n/routing';

interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  activities: string[];
  accommodation: string;
  meals: string[];
}

interface TourPackage {
  id: string;
  name: string;
  slug: string;
  price: number;
  duration: number;
  images: string[];
  rating: number;
  reviewCount: number;
}

interface PlannerResponse {
  summary: string;
  estimatedCost: number;
  itinerary: ItineraryDay[];
  recommendedPackages: TourPackage[];
  tips: string[];
}

const INTERESTS = ['Nature', 'Culture', 'Beach', 'Adventure', 'Food', 'Surfing', 'Wildlife'];
const GROUP_TYPES = [
  { value: 'solo', label: 'Solo Traveler' },
  { value: 'couple', label: 'Couple / Honeymoon' },
  { value: 'family', label: 'Family with Kids' },
  { value: 'group', label: 'Group of Friends' },
];

export default function AIPlanner() {
  const [budget, setBudget] = useState(1500);
  const [duration, setDuration] = useState(7);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Nature', 'Culture']);
  const [groupType, setGroupType] = useState('couple');
  const [groupSize, setGroupSize] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<PlannerResponse | null>(null);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const response = await apiPost<PlannerResponse>('/ai/planner', {
        budget,
        duration,
        interests: selectedInterests.map((i) => i.toLowerCase()),
        groupType,
        groupSize,
      });

      if (response.success && response.data) {
        setPlan(response.data);
      }
    } catch (err) {
      console.error('Failed to generate plan:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-10">
      {/* Form Panel */}
      <div className="glass rounded-3xl border border-white/5 p-6 md:p-10 shadow-glass-md flex flex-col lg:flex-row gap-10">
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex items-center gap-2 text-gold">
            <Sparkles size={20} className="animate-pulse" />
            <h3 className="font-playfair text-xl md:text-2xl font-bold text-white">Customize Your Journey</h3>
          </div>

          {/* Budget Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-gray-400">Total Budget (USD)</span>
              <span className="text-gold font-mono">${budget}</span>
            </div>
            <input
              type="range"
              min="300"
              max="5000"
              step="100"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-gold bg-gray-800 rounded-lg h-2"
            />
            <div className="flex justify-between text-[10px] text-gray-600">
              <span>$300</span>
              <span>$5000+</span>
            </div>
          </div>

          {/* Duration Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-gray-400">Duration (Days)</span>
              <span className="text-teal font-mono">{duration} Days</span>
            </div>
            <input
              type="range"
              min="3"
              max="14"
              step="1"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-teal bg-gray-800 rounded-lg h-2"
            />
            <div className="flex justify-between text-[10px] text-gray-600">
              <span>3 Days</span>
              <span>14 Days</span>
            </div>
          </div>

          {/* Group Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Group Type</label>
            <select
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
            >
              {GROUP_TYPES.map((g) => (
                <option key={g.value} value={g.value} className="bg-black text-white">
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests Panel */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">
              What interests you?
            </label>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {INTERESTS.map((interest) => {
                const selected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-full px-4.5 py-2 text-xs font-semibold tracking-wider transition border ${
                      selected
                        ? 'bg-teal border-teal text-white'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full mt-auto rounded-2xl bg-gold hover:bg-white text-black font-semibold px-6 py-4 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-gold/10"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Generating Itinerary...
              </div>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Dream Itinerary
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Plan Output Display */}
      {plan && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-8"
        >
          {/* Summary Box */}
          <div className="glass rounded-3xl border border-white/10 bg-gradient-to-br from-[#121212]/80 to-[#00C9B8]/5 p-6 md:p-8 flex flex-col gap-3">
            <span className="text-xs font-bold text-teal tracking-widest uppercase">AI Travel Advisor Summary</span>
            <p className="font-playfair text-lg md:text-xl text-gray-200 leading-relaxed font-light">
              {plan.summary}
            </p>
            <div className="flex items-center gap-1 text-sm text-gold mt-2 font-mono">
              <DollarSign size={15} />
              <span>Estimated Cost: ~${plan.estimatedCost} USD</span>
            </div>
          </div>

          {/* Itinerary Day Cards */}
          <div className="flex flex-col gap-6">
            <h4 className="font-playfair text-2xl font-bold text-white border-b border-white/5 pb-2">
              Day-by-Day Itinerary
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plan.itinerary.map((day) => (
                <div
                  key={day.day}
                  className="glass rounded-3xl border border-white/5 p-6 flex flex-col gap-4 bg-dark/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-gold/10 border border-gold/20 text-gold px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
                      Day {day.day}
                    </span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1 font-medium">
                      <Calendar size={11} className="text-teal" />
                      {day.meals.join(' • ')}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h5 className="font-playfair font-bold text-white text-lg">{day.title}</h5>
                    <p className="font-inter text-xs text-gray-400 font-light leading-relaxed">
                      {day.description}
                    </p>
                  </div>

                  {/* Activities List */}
                  <div className="flex flex-col gap-1.5 border-t border-white/5 pt-3 mt-1">
                    <span className="text-[10px] text-gray-500 uppercase font-semibold">Planned Excursions:</span>
                    <ul className="flex flex-col gap-1.5 mt-1">
                      {day.activities.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                          <Check size={12} className="text-teal mt-0.5 shrink-0" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-[10px] text-gray-500 mt-auto pt-3 border-t border-white/5">
                    🏨 Accommodation: <span className="text-white font-medium">{day.accommodation}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Tour Packages */}
          {plan.recommendedPackages && plan.recommendedPackages.length > 0 && (
            <div className="flex flex-col gap-6 mt-6">
              <h4 className="font-playfair text-2xl font-bold text-white border-b border-white/5 pb-2">
                Recommended Matching Packages
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plan.recommendedPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="glass rounded-3xl border border-white/5 overflow-hidden flex flex-col shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full">
                      <img
                        src={pkg.images[0] || 'https://images.unsplash.com/photo-1542856391-010fb87dcfed'}
                        alt={pkg.name}
                        className="object-cover h-full w-full"
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <h5 className="font-playfair font-bold text-white text-base line-clamp-1">{pkg.name}</h5>
                      <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
                        <span className="text-sm font-bold text-teal">${pkg.price} USD</span>
                        <Link
                          href={`/packages/${pkg.slug}`}
                          className="rounded-xl bg-gold px-3.5 py-2 text-[10px] font-bold text-black uppercase tracking-wider"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Advisor Tips */}
          {plan.tips && plan.tips.length > 0 && (
            <div className="glass rounded-3xl border border-white/5 p-6 md:p-8 bg-dark/40 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-teal">
                <HelpCircle size={18} />
                <h4 className="font-playfair text-lg font-bold text-white">General Travel Advice</h4>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {plan.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-gray-400">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

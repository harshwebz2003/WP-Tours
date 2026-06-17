"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="relative py-24 bg-dark overflow-hidden">
      {/* Decorative colored glow spheres */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[450px] w-[450px] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#121212]/90 to-[#1a1a2e]/50 p-8 md:p-14 text-center shadow-glass-lg"
        >
          {/* Top subtle visual element */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 border border-gold/20 mb-6 text-gold">
            <Send size={20} />
          </div>

          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-white mb-4">
            Join the WP Travel Club
          </h2>
          <p className="font-inter text-gray-400 text-sm md:text-base font-light max-w-lg mx-auto mb-8 leading-relaxed">
            Subscribe to receive exclusive travel deals, customized itineraries, and expert guides for Sri Lanka directly in your inbox.
          </p>

          {submitted ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center gap-3 text-teal"
            >
              <CheckCircle2 size={44} className="animate-bounce" />
              <span className="font-semibold text-lg text-white">Subscription Successful!</span>
              <span className="text-sm text-gray-400">Welcome aboard. Check your inbox for updates.</span>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                placeholder="Enter your email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-5 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-all"
              />
              <button
                type="submit"
                className="rounded-2xl bg-gold hover:bg-white text-black text-sm font-semibold px-6 py-3.5 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Subscribe
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter,
  Youtube, Send, Heart, ArrowRight, Compass
} from "lucide-react";
import { generateWhatsAppLink } from "@/lib/utils";

const FOOTER_LINKS = {
  destinations: [
    { label: "Sigiriya", href: "/destinations/sigiriya" },
    { label: "Ella", href: "/destinations/ella" },
    { label: "Kandy", href: "/destinations/kandy" },
    { label: "Galle", href: "/destinations/galle" },
    { label: "Mirissa Beach", href: "/destinations/mirissa" },
    { label: "Yala National Park", href: "/destinations/yala" },
    { label: "Nuwara Eliya", href: "/destinations/nuwara-eliya" },
    { label: "Trincomalee", href: "/destinations/trincomalee" },
  ],
  services: [
    { label: "Tour Packages", href: "/packages" },
    { label: "Hotel Booking", href: "/hotels" },
    { label: "Airport Transfer", href: "/transport" },
    { label: "Private Driver", href: "/transport" },
    { label: "AI Trip Planner", href: "/ai-planner" },
    { label: "Group Tours", href: "/packages?category=group" },
    { label: "Honeymoon Packages", href: "/packages?category=honeymoon" },
    { label: "Wildlife Safari", href: "/packages?category=wildlife" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "Blog", href: "/blog" },
    { label: "Reviews", href: "/reviews" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund Policy", href: "/refund" },
  ],
};

const SOCIAL_LINKS = [
  { icon: Facebook, href: "https://facebook.com/wptours", label: "Facebook", color: "#1877F2" },
  { icon: Instagram, href: "https://instagram.com/wptours", label: "Instagram", color: "#E4405F" },
  { icon: Twitter, href: "https://twitter.com/wptours", label: "Twitter", color: "#1DA1F2" },
  { icon: Youtube, href: "https://youtube.com/wptours", label: "YouTube", color: "#FF0000" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    await new Promise((res) => setTimeout(res, 1000));
    setIsSubscribed(true);
    setIsSubmitting(false);
    setEmail("");
  };

  return (
    <footer className="relative bg-dark-100 border-t border-white/5 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-gold-400/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl" />
      </div>

      {/* MAIN FOOTER CONTENT */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

          {/* ====== BRAND COLUMN ====== */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
                <span className="text-navy font-playfair font-bold text-xl">W</span>
              </div>
              <div>
                <div className="font-playfair font-bold text-xl gradient-text-gold">
                  WP Tours & Travels
                </div>
                <div className="text-xs text-gray-500 tracking-wider">
                  Pearl of the Indian Ocean
                </div>
              </div>
            </Link>

            <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-xs">
              Your trusted partner for unforgettable Sri Lanka adventures. We craft personalized journeys that capture the island&apos;s magic — from ancient temples to pristine beaches.
            </p>

            {/* Online Status */}
            <div className="flex items-center gap-2 mb-6">
              <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
              </div>
              <span className="text-xs text-green-400 font-medium">We are Online</span>
              <span className="text-xs text-gray-500">— Available 24/7</span>
            </div>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin size={14} className="text-gold-400 mt-0.5 shrink-0" />
                <span className="text-sm text-gray-400">
                  Walahanduwa, Galle, Sri Lanka 80000
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={14} className="text-gold-400 shrink-0" />
                <div>
                  <a href="tel:+94711275414" className="text-sm text-gray-400 hover:text-teal-400 transition-colors block">
                    +94 711 275 414
                  </a>
                  <a href="tel:+94711275414" className="text-sm text-gray-400 hover:text-teal-400 transition-colors">
                    071 127 5414
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={14} className="text-gold-400 shrink-0" />
                <a
                  href="mailto:wasanthawasantha364@gmail.com"
                  className="text-sm text-gray-400 hover:text-teal-400 transition-colors"
                >
                  wasanthawasantha364@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={14} className="text-gold-400 shrink-0" />
                <span className="text-sm text-gray-400">24/7 — Always Available</span>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-6">
              {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full glass flex items-center justify-center text-gray-400 hover:text-white hover:border-gold-400/30 transition-all"
                >
                  <Icon size={15} />
                </a>
              ))}
              {/* WhatsApp */}
              <a
                href={generateWhatsAppLink("Hello WP Tours! I would like to know more about your packages.")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-all"
                style={{ background: "#25D366" }}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
          </motion.div>

          {/* ====== DESTINATIONS ====== */}
          <motion.div variants={itemVariants}>
            <h4 className="font-playfair font-bold text-white text-lg mb-5">
              Destinations
            </h4>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.destinations.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-1.5 group"
                  >
                    <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* ====== SERVICES ====== */}
          <motion.div variants={itemVariants}>
            <h4 className="font-playfair font-bold text-white text-lg mb-5">
              Our Services
            </h4>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.services.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-1.5 group"
                  >
                    <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* ====== NEWSLETTER + MAP ====== */}
          <motion.div variants={itemVariants}>
            <h4 className="font-playfair font-bold text-white text-lg mb-5">
              Stay Updated
            </h4>
            <p className="text-sm text-gray-400 mb-4">
              Get exclusive travel deals and Sri Lanka travel tips delivered to your inbox.
            </p>

            {isSubscribed ? (
              <div className="flex items-center gap-2 py-3 px-4 rounded-xl bg-teal-500/10 border border-teal-500/20">
                <Heart size={16} className="text-teal-400" />
                <span className="text-sm text-teal-400 font-medium">Thanks for subscribing!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="input-glass w-full text-sm"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gold w-full flex items-center justify-center gap-2 text-xs py-2.5"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-navy/30 border-t-navy rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={13} />
                      Subscribe Now
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Map embed */}
            <div className="mt-5 rounded-xl overflow-hidden border border-white/10">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63407.25694073977!2d80.18997155!3d6.053519!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae173a60f82c299%3A0x4f4c0a0aae8e7a3f!2sGalle%2C%20Sri%20Lanka!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
                width="100%"
                height="140"
                style={{ border: 0, filter: "brightness(0.8) saturate(0.5)" }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="WP Tours & Travels Location - Galle, Sri Lanka"
              />
            </div>

            {/* Company links */}
            <div className="mt-4 space-y-2">
              {FOOTER_LINKS.company.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs text-gray-500 hover:text-gray-300 transition-colors block"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ====== BOTTOM BAR ====== */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Compass size={14} className="text-gold-400" />
            <span>
              © {new Date().getFullYear()} WP Tours & Travels. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            Made with <Heart size={12} className="text-red-400 mx-1" /> in Galle, Sri Lanka
          </div>
        </div>
      </motion.div>
    </footer>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, Globe, ChevronDown, User, Heart, LogOut,
  LayoutDashboard, Sun, Moon, Phone, Mail, MapPin
} from "lucide-react";
import { useThemeContext } from "@/contexts/ThemeContext";
import { useAuthContext } from "@/contexts/AuthContext";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Packages", href: "/packages" },
  { label: "Hotels", href: "/hotels" },
  { label: "Transport", href: "/transport" },
  { label: "Blog", href: "/blog" },
  { label: "AI Planner", href: "/ai-planner", badge: "AI" },
];

const LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "si", label: "සිංහල", flag: "🇱🇰" },
  { code: "ta", label: "தமிழ்", flag: "🇮🇳" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useThemeContext();
  const { user, isAuthenticated, logout } = useAuthContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Track scroll for glass effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled
            ? "glass shadow-nav-scroll py-3"
            : "bg-transparent py-5"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* ====== LOGO ====== */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
                  <span className="text-navy font-playfair font-bold text-lg">W</span>
                </div>
              </div>
              <div className="flex flex-col -space-y-0.5">
                <span className="font-playfair font-bold text-lg leading-none gradient-text-gold">
                  WP Tours
                </span>
                <span className="font-inter text-[10px] text-gray-400 tracking-widest uppercase leading-none">
                  & Travels
                </span>
              </div>
            </Link>

            {/* ====== DESKTOP NAV ====== */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 rounded-full font-inter text-sm font-medium transition-all duration-300 flex items-center gap-1.5",
                    isActive(link.href)
                      ? "text-gold-400"
                      : "text-gray-300 hover:text-white"
                  )}
                >
                  {link.label}
                  {link.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">
                      {link.badge}
                    </span>
                  )}
                  {isActive(link.href) && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold-400"
                    />
                  )}
                </Link>
              ))}
            </nav>

            {/* ====== RIGHT CONTROLS ====== */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Language Selector */}
              <div className="relative" ref={langMenuRef}>
                <button
                  onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-sm text-gray-300 hover:text-white transition-all"
                >
                  <Globe size={14} />
                  <span>{selectedLang.flag}</span>
                  <span className="hidden xl:inline">{selectedLang.code.toUpperCase()}</span>
                  <ChevronDown size={12} className={cn("transition-transform", isLangMenuOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {isLangMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-44 glass rounded-xl overflow-hidden shadow-glass-lg z-50"
                    >
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => { setSelectedLang(lang); setIsLangMenuOpen(false); }}
                          className={cn(
                            "w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors hover:bg-white/5",
                            selectedLang.code === lang.code ? "text-gold-400" : "text-gray-300"
                          )}
                        >
                          <span>{lang.flag}</span>
                          <span>{lang.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 rounded-full glass flex items-center justify-center text-gray-300 hover:text-gold-400 transition-all hover:shadow-gold"
                aria-label="Toggle theme"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isDark ? "moon" : "sun"}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                  </motion.div>
                </AnimatePresence>
              </button>

              {/* User Menu */}
              {isAuthenticated && user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full glass hover:border-gold-400/30 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-xs font-bold text-navy">
                      {getInitials(user.name)}
                    </div>
                    <span className="hidden xl:inline text-sm text-gray-200 font-medium">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown size={12} className="text-gray-400" />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 glass rounded-xl overflow-hidden shadow-glass-lg z-50"
                      >
                        <div className="px-4 py-3 border-b border-white/10">
                          <p className="text-sm font-semibold text-white">{user.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
                        </div>
                        <div className="py-1">
                          <Link href="/dashboard" onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                            <LayoutDashboard size={15} />
                            Dashboard
                          </Link>
                          <Link href="/bookings" onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                            <MapPin size={15} />
                            My Bookings
                          </Link>
                          <Link href="/wishlist" onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                            <Heart size={15} />
                            Wishlist
                          </Link>
                          <Link href="/profile" onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                            <User size={15} />
                            Profile
                          </Link>
                          {(user.role === "admin" || user.role === "super_admin") && (
                            <Link href="/admin" onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gold-400 hover:bg-gold-400/5 transition-colors">
                              <LayoutDashboard size={15} />
                              Admin Panel
                            </Link>
                          )}
                        </div>
                        <div className="py-1 border-t border-white/10">
                          <button
                            onClick={() => { logout(); setIsUserMenuOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/5 transition-colors"
                          >
                            <LogOut size={15} />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login" className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-300 hover:text-white transition-colors">
                    Login
                  </Link>
                  <Link href="/register" className="btn-gold text-xs py-2 px-5">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {/* ====== MOBILE HAMBURGER ====== */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden w-10 h-10 rounded-full glass flex items-center justify-center text-white"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ====== MOBILE DRAWER ====== */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-60 lg:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-80 glass-navy z-70 lg:hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                    <span className="text-navy font-bold text-sm">W</span>
                  </div>
                  <span className="font-playfair font-bold gradient-text-gold">WP Tours</span>
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="w-8 h-8 rounded-full glass flex items-center justify-center text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Nav Links */}
              <nav className="flex-1 overflow-y-auto p-5 space-y-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between px-4 py-3 rounded-xl font-inter font-medium transition-all",
                        isActive(link.href)
                          ? "bg-gold-400/10 text-gold-400 border border-gold-400/20"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      {link.label}
                      {link.badge && (
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-500/20 text-teal-400">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* Controls */}
              <div className="p-5 border-t border-white/10 space-y-3">
                {/* Theme + Language row */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleTheme}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl glass text-sm text-gray-300"
                  >
                    {isDark ? <Sun size={15} /> : <Moon size={15} />}
                    {isDark ? "Light Mode" : "Dark Mode"}
                  </button>
                  <button className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl glass text-sm text-gray-300">
                    <Globe size={14} />
                    {selectedLang.flag}
                  </button>
                </div>

                {/* Contact quick links */}
                <div className="space-y-2">
                  <a href="tel:+94711275414" className="flex items-center gap-2 text-sm text-gray-400 hover:text-teal-400">
                    <Phone size={13} />
                    +94 711 275 414
                  </a>
                  <a href="mailto:wasanthawasantha364@gmail.com" className="flex items-center gap-2 text-sm text-gray-400 hover:text-teal-400">
                    <Mail size={13} />
                    wasanthawasantha364@gmail.com
                  </a>
                </div>

                {/* Auth buttons */}
                {isAuthenticated && user ? (
                  <div className="space-y-2">
                    <Link href="/dashboard" onClick={() => setIsMobileOpen(false)}
                      className="block w-full text-center py-2.5 rounded-xl glass text-sm text-white font-medium">
                      My Dashboard
                    </Link>
                    <button
                      onClick={() => { logout(); setIsMobileOpen(false); }}
                      className="w-full py-2.5 rounded-xl border border-red-400/20 text-sm text-red-400"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link href="/login" onClick={() => setIsMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl glass text-sm text-gray-300 font-medium">
                      Login
                    </Link>
                    <Link href="/register" onClick={() => setIsMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl btn-gold text-xs">
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

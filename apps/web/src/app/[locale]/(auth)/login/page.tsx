"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthContext } from '@/contexts/AuthContext';
import { Link, useRouter } from '@/i18n/routing';
import { Compass, Sparkles, Mail, Lock } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuthContext();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    const success = await login(email, password);
    setIsSubmitting(false);

    if (success) {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-teal/5 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass rounded-3xl border border-white/5 p-8 shadow-glass-lg z-10"
      >
        {/* Branding header */}
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 border border-gold/20 text-gold mb-1">
            <Compass className="animate-spin-slow" size={24} />
          </div>
          <h2 className="font-playfair text-2xl font-bold text-white tracking-wide">
            WP Tours & Travels
          </h2>
          <span className="text-xs text-gray-500 font-inter uppercase tracking-widest">
            Sri Lanka Luxury Travel Portal
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-medium">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 pl-11 text-sm text-white focus:outline-none focus:border-gold transition"
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-gray-400 font-medium">Password</label>
              <span className="text-gold hover:text-white transition cursor-pointer">
                Forgot Password?
              </span>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 pl-11 text-sm text-white focus:outline-none focus:border-gold transition"
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-gold hover:bg-white text-black font-semibold py-3.5 transition duration-300 shadow-md shadow-gold/5 flex items-center justify-center"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Sign In'}
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center my-6 gap-3">
          <hr className="flex-grow border-white/5" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Or Continue With</span>
          <hr className="flex-grow border-white/5" />
        </div>

        {/* Google OAuth Login */}
        <button
          onClick={loginWithGoogle}
          className="w-full rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 py-3.5 text-sm font-semibold text-white transition-all flex items-center justify-center gap-2"
        >
          <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24">
            <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114-3.555 0-6.438-2.883-6.438-6.438s2.883-6.438 6.438-6.438c1.61 0 3.08.59 4.22 1.57l3.05-3.05c-1.99-1.85-4.63-2.98-7.27-2.98-6.63 0-12 5.37-12 12s5.37 12 12 12c7.22 0 11.23-5.09 10.23-12H12.24z" />
          </svg>
          Google Account
        </button>

        {/* Register Link */}
        <div className="text-center text-xs text-gray-400 mt-8">
          Don't have an account?{' '}
          <Link href="/register" className="text-gold hover:text-white transition font-semibold">
            Create Account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

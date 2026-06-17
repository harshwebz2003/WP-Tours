"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from '@/i18n/routing';
import { apiPost } from '@/lib/api';
import { Compass, Key } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function VerifyOtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      toast.error('Please enter a valid OTP code');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiPost('/auth/verify-otp', { otp });
      if (response.success) {
        toast.success('Account verified successfully!');
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error(err.message || 'Verification failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      const response = await apiPost('/auth/resend-otp');
      if (response.success) {
        toast.success('A new OTP has been sent to your email.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to resend OTP');
    } finally {
      setIsResending(false);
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
            <Key className="animate-pulse" size={24} />
          </div>
          <h2 className="font-playfair text-2xl font-bold text-white tracking-wide">
            Verify Your Account
          </h2>
          <p className="text-xs text-gray-500 font-inter max-w-xs leading-relaxed mt-1">
            We have sent a 6-digit OTP verification code to your registered email address.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-medium text-center">Verification Code</label>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-4 text-center text-xl font-bold text-gold tracking-widest focus:outline-none focus:border-gold transition"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otp.length < 6}
            className="w-full rounded-2xl bg-gold hover:bg-white text-black font-semibold py-3.5 transition duration-300 shadow-md shadow-gold/5 flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Confirm Verification'}
          </button>
        </form>

        {/* Resend Link */}
        <div className="text-center text-xs text-gray-400 mt-8 flex flex-col gap-2">
          <span>Didn't receive the email code?</span>
          <button
            onClick={handleResend}
            disabled={isResending}
            className="text-teal hover:text-white transition font-semibold text-center mx-auto"
          >
            {isResending ? 'Resending...' : 'Resend Verification Code'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

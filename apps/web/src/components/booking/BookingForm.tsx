"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, Ticket, CreditCard, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { useBooking, BookingItem } from '@/hooks/useBooking';
import BookingSteps from '../ui/BookingSteps';
import LoadingSpinner from '../ui/LoadingSpinner';

interface BookingFormProps {
  item: BookingItem;
}

export default function BookingForm({ item }: BookingFormProps) {
  const {
    currentStep,
    formData,
    pricing,
    isSuccess,
    bookingRef,
    isLoading,
    isCouponLoading,
    updateFormData,
    nextStep,
    prevStep,
    applyCoupon,
    confirmBooking,
  } = useBooking(item);

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  // Validate Step 1 (Dates)
  const isStep1Valid = formData.checkIn && formData.checkOut;

  // Process mock card payment
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc) return;

    setIsPaying(true);
    // Simulate Stripe Payment Gateway processing
    setTimeout(() => {
      setIsPaying(false);
      // Confirm booking inside useBooking hook using mock payment intent ID
      confirmBooking(`pi_mock_${Math.random().toString(36).substring(7)}`);
    }, 2500);
  };

  return (
    <div className="w-full glass rounded-3xl border border-white/5 shadow-glass-lg p-6 md:p-8 flex flex-col gap-6">
      <div className="flex flex-col border-b border-white/5 pb-4">
        <span className="text-xs font-semibold text-gold tracking-widest uppercase">Travel Booking</span>
        <h3 className="font-playfair text-xl md:text-2xl font-bold text-white mt-1">{item.name}</h3>
      </div>

      {/* Booking Steps Progress Indicator */}
      {!isSuccess && <BookingSteps currentStep={currentStep} />}

      <AnimatePresence mode="wait">
        {isSuccess ? (
          /* Success Screen */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center py-8 gap-4"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal/20 border border-teal text-teal mb-2">
              <ShieldCheck size={28} />
            </div>
            <h4 className="font-playfair text-2xl font-bold text-white">Booking Confirmed!</h4>
            <p className="font-inter text-sm text-gray-400 max-w-sm">
              Thank you for traveling with WP Tours & Travels. Your booking is secured!
            </p>
            <div className="rounded-2xl bg-white/5 px-5 py-3.5 border border-white/10 mt-2">
              <span className="text-xs text-gray-500 uppercase tracking-wider block">Booking Reference</span>
              <span className="text-lg font-bold text-gold font-mono">{bookingRef || 'WPT-58920'}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              A PDF invoice and itinerary confirmation has been sent to your email.
            </p>
          </motion.div>
        ) : (
          /* Multi-step form content */
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.3 }}
            className="min-h-[250px] flex flex-col gap-6"
          >
            {/* STEP 1: DATE SELECTION */}
            {currentStep === 1 && (
              <div className="flex flex-col gap-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-teal uppercase tracking-wider">
                  <Calendar size={13} />
                  Choose Travel Dates
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-medium">Check-In / Start Date</label>
                    <input
                      type="date"
                      required
                      value={formData.checkIn ? new Date(formData.checkIn).toISOString().split('T')[0] : ''}
                      onChange={(e) => updateFormData({ checkIn: e.target.value ? new Date(e.target.value) : null })}
                      className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-medium">Check-Out / End Date</label>
                    <input
                      type="date"
                      required
                      min={formData.checkIn ? new Date(formData.checkIn).toISOString().split('T')[0] : ''}
                      value={formData.checkOut ? new Date(formData.checkOut).toISOString().split('T')[0] : ''}
                      onChange={(e) => updateFormData({ checkOut: e.target.value ? new Date(e.target.value) : null })}
                      className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: GUEST DETAILS */}
            {currentStep === 2 && (
              <div className="flex flex-col gap-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-teal uppercase tracking-wider">
                  <Users size={13} />
                  Select Guests & Special Requests
                </span>

                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400">Adults</span>
                    <span className="text-lg font-bold text-white mt-1">{formData.adults}</span>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => updateFormData({ adults: Math.max(1, formData.adults - 1) })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        -
                      </button>
                      <button
                        onClick={() => updateFormData({ adults: formData.adults + 1 })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400">Children</span>
                    <span className="text-lg font-bold text-white mt-1">{formData.children}</span>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => updateFormData({ children: Math.max(0, formData.children - 1) })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        -
                      </button>
                      <button
                        onClick={() => updateFormData({ children: formData.children + 1 })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-xs text-gray-400">Infants</span>
                    <span className="text-lg font-bold text-white mt-1">{formData.infants}</span>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => updateFormData({ infants: Math.max(0, formData.infants - 1) })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        -
                      </button>
                      <button
                        onClick={() => updateFormData({ infants: formData.infants + 1 })}
                        className="h-7 w-7 rounded-full bg-white/10 hover:bg-gold/20 flex items-center justify-center font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mt-2">
                  <label className="text-xs text-gray-400 font-medium">Special Requests / Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Enter any medical requests, food allergies, room preferences, etc."
                    value={formData.specialRequests}
                    onChange={(e) => updateFormData({ specialRequests: e.target.value })}
                    className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-gold transition resize-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: PRICING BREAKDOWN */}
            {currentStep === 3 && (
              <div className="flex flex-col gap-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-teal uppercase tracking-wider">
                  <Ticket size={13} />
                  Apply Discount Coupon
                </span>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Promo Code (e.g. WELCOME10)"
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value)}
                    className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white uppercase focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      applyCoupon(couponCodeInput);
                      updateFormData({ couponCode: couponCodeInput });
                    }}
                    disabled={isCouponLoading}
                    className="rounded-2xl bg-gold hover:bg-white text-black font-semibold text-xs px-5 py-3 transition duration-300"
                  >
                    {isCouponLoading ? 'Validating...' : 'Apply'}
                  </button>
                </div>

                {/* Price Summary */}
                <div className="flex flex-col gap-3.5 border-t border-white/5 pt-4 mt-2">
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Base Fare Subtotal</span>
                    <span>${pricing.subtotal.toFixed(2)} USD</span>
                  </div>
                  {pricing.discount > 0 && (
                    <div className="flex justify-between text-sm text-teal">
                      <span>Promo Discount ({formData.couponDiscount}%)</span>
                      <span>-${pricing.discount.toFixed(2)} USD</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>VAT & Service Charge (15%)</span>
                    <span>${pricing.taxes.toFixed(2)} USD</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
                    <span className="text-gold">Total Final Amount</span>
                    <span>${pricing.total.toFixed(2)} USD</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: PAYMENT SIMULATOR */}
            {currentStep === 4 && (
              <form onSubmit={handlePaymentSubmit} className="flex flex-col gap-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-teal uppercase tracking-wider">
                  <CreditCard size={13} />
                  Stripe Secure Checkout
                </span>

                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-medium">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())}
                      maxLength={19}
                      className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-gray-400 font-medium">Expiry Date</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').replace(/(.{2})/, '$1/').trim())}
                        maxLength={5}
                        className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-gray-400 font-medium">CVC / CVV</label>
                      <input
                        type="password"
                        required
                        placeholder="***"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                        maxLength={3}
                        className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white focus:outline-none focus:border-gold transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-teal mt-1">
                  <ShieldCheck size={14} />
                  <span>Your transaction is encrypted and secured by Stripe.</span>
                </div>
              </form>
            )}

            {/* Step Actions */}
            <div className="flex justify-between items-center border-t border-white/5 pt-5 mt-auto">
              {currentStep > 1 ? (
                <button
                  onClick={prevStep}
                  disabled={isPaying}
                  className="flex items-center gap-1.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-3 text-sm font-semibold text-white transition-all duration-300"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  disabled={currentStep === 1 && !isStep1Valid}
                  className="flex items-center gap-1.5 rounded-2xl bg-gold hover:bg-white text-black px-6 py-3 text-sm font-semibold transition-all duration-300 disabled:opacity-30 disabled:pointer-events-none"
                >
                  Next Step
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handlePaymentSubmit}
                  disabled={isPaying || !cardNumber || !cardExpiry || !cardCvc}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-teal hover:bg-white text-white hover:text-black px-6 py-3 text-sm font-semibold transition-all duration-300 disabled:opacity-30 disabled:pointer-events-none w-full sm:w-auto min-w-[150px]"
                >
                  {isPaying ? (
                    <div className="flex items-center gap-2">
                      <LoadingSpinner size="sm" />
                      Processing...
                    </div>
                  ) : (
                    `Pay $${pricing.total.toFixed(2)} USD`
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

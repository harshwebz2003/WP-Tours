"use client";

import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost } from "@/lib/api";
import toast from "react-hot-toast";

export type BookingStep = 1 | 2 | 3 | 4;

export interface BookingItem {
  type: "package" | "hotel" | "transport";
  itemId: string;
  name: string;
  image: string;
  basePrice: number;
  duration?: string;
}

export interface BookingFormData {
  checkIn: Date | null;
  checkOut: Date | null;
  adults: number;
  children: number;
  infants: number;
  specialRequests: string;
  couponCode: string;
  couponDiscount: number;
  paymentIntentId?: string;
}

export interface BookingPricing {
  subtotal: number;
  discount: number;
  taxes: number;
  total: number;
  currency: string;
}

const initialFormData: BookingFormData = {
  checkIn: null,
  checkOut: null,
  adults: 2,
  children: 0,
  infants: 0,
  specialRequests: "",
  couponCode: "",
  couponDiscount: 0,
};

export function useBooking(item?: BookingItem) {
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [formData, setFormData] = useState<BookingFormData>(initialFormData);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState<string>("");

  // ============================================================
  // PRICING CALCULATION
  // ============================================================
  const pricing: BookingPricing = (() => {
    if (!item) return { subtotal: 0, discount: 0, taxes: 0, total: 0, currency: "USD" };

    const guestCount = formData.adults + formData.children;
    const subtotal = item.basePrice * guestCount;
    const discount = formData.couponDiscount
      ? (subtotal * formData.couponDiscount) / 100
      : 0;
    const taxable = subtotal - discount;
    const taxes = taxable * 0.15; // 15% VAT
    const total = taxable + taxes;

    return {
      subtotal,
      discount,
      taxes,
      total,
      currency: "USD",
    };
  })();

  // ============================================================
  // UPDATE FORM DATA
  // ============================================================
  const updateFormData = useCallback(
    (updates: Partial<BookingFormData>) => {
      setFormData((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  // ============================================================
  // NAVIGATION
  // ============================================================
  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, 4) as BookingStep);
  }, []);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1) as BookingStep);
  }, []);

  const goToStep = useCallback((step: BookingStep) => {
    setCurrentStep(step);
  }, []);

  // ============================================================
  // APPLY COUPON
  // ============================================================
  const couponMutation = useMutation({
    mutationFn: (code: string) =>
      apiPost<{ discount: number; message: string }>("/coupons/validate", { code }),
    onSuccess: (response) => {
      if (response.success && response.data) {
        updateFormData({ couponDiscount: response.data.discount });
        toast.success(`Coupon applied! ${response.data.discount}% off`);
      }
    },
    onError: () => {
      toast.error("Invalid or expired coupon code");
    },
  });

  const applyCoupon = (code: string) => {
    if (code.trim()) {
      couponMutation.mutate(code);
    }
  };

  // ============================================================
  // CREATE BOOKING
  // ============================================================
  const bookingMutation = useMutation({
    mutationFn: (paymentIntentId: string) =>
      apiPost<{ bookingRef: string }>("/bookings", {
        ...formData,
        type: item?.type,
        itemId: item?.itemId,
        paymentIntentId,
        pricing,
      }),
    onSuccess: (response) => {
      if (response.success && response.data) {
        setBookingRef(response.data.bookingRef);
        setIsSuccess(true);
        queryClient.invalidateQueries({ queryKey: ["bookings"] });
        toast.success("Booking confirmed! Check your email for details.");
      }
    },
    onError: () => {
      toast.error("Booking failed. Please try again.");
    },
  });

  const confirmBooking = (paymentIntentId: string) => {
    bookingMutation.mutate(paymentIntentId);
  };

  // ============================================================
  // RESET
  // ============================================================
  const reset = () => {
    setFormData(initialFormData);
    setCurrentStep(1);
    setIsSuccess(false);
    setBookingRef("");
  };

  return {
    currentStep,
    formData,
    pricing,
    isSuccess,
    bookingRef,
    isLoading: bookingMutation.isPending,
    isCouponLoading: couponMutation.isPending,
    updateFormData,
    nextStep,
    prevStep,
    goToStep,
    applyCoupon,
    confirmBooking,
    reset,
  };
}

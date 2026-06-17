"use client";

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookingStepsProps {
  currentStep: number;
  steps?: string[];
  className?: string;
}

const DEFAULT_STEPS = ['Dates', 'Guests', 'Discount', 'Payment'];

export default function BookingSteps({
  currentStep,
  steps = DEFAULT_STEPS,
  className,
}: BookingStepsProps) {
  return (
    <div className={cn("w-full py-6", className)}>
      <div className="flex items-center justify-between relative max-w-xl mx-auto">
        {/* Background Line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-800 -translate-y-1/2 -z-10" />

        {/* Progress Line */}
        <motion.div
          className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-gold to-teal -translate-y-1/2 -z-10"
          initial={{ width: '0%' }}
          animate={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        />

        {/* Step Nodes */}
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isCompleted = currentStep > stepNum;
          const isActive = currentStep === stepNum;

          return (
            <div key={idx} className="flex flex-col items-center gap-2 relative">
              {/* Node Circle */}
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.15 : 1,
                  backgroundColor: isCompleted
                    ? '#D4AF37' // gold
                    : isActive
                    ? '#00C9B8' // teal
                    : '#121212', // dark
                  borderColor: isCompleted || isActive ? '#ffffff' : '#262626',
                }}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300",
                  isCompleted ? "text-[#0d0d0d]" : isActive ? "text-white" : "text-gray-500"
                )}
              >
                {isCompleted ? (
                  <Check size={14} className="stroke-[3]" />
                ) : (
                  stepNum
                )}
              </motion.div>

              {/* Step Label */}
              <span
                className={cn(
                  "absolute -bottom-6 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider transition-colors duration-300",
                  isCompleted ? "text-gold" : isActive ? "text-teal" : "text-gray-500"
                )}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

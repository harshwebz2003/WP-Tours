"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, HelpCircle } from 'lucide-react';
import SectionTitle from '../ui/SectionTitle';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "Do I need a visa to visit Sri Lanka?",
    answer: "Yes, most foreign nationals require an Electronic Travel Authorization (ETA) to enter Sri Lanka. You can easily apply online via the official ETA website before arrival. Visas are typically granted for 30 days."
  },
  {
    question: "When is the best season to travel to Sri Lanka?",
    answer: "Sri Lanka has two distinct monsoons, meaning there is always a perfect beach somewhere. For the Southwest coast (Galle, Mirissa, Colombo) and Hill Country (Ella), visit between November and April. For the Northeast coast (Trincomalee, Arugam Bay), visit between May and September."
  },
  {
    question: "What currency is used in Sri Lanka?",
    answer: "Sri Lankan Rupee (LKR) is the official currency. While major hotels and upscale shops accept credit cards and USD, we highly recommend carrying cash (LKR) for local markets, street food stalls, and tuk-tuks."
  },
  {
    question: "Is Sri Lanka safe for travelers?",
    answer: "Yes, Sri Lanka is generally very safe and welcoming for tourists. Local hospitality is legendary. As with any destination, practice common-sense safety measures, lock valuables in hotel safes, and use reputable agencies like WP Tours for transport."
  },
  {
    question: "What are the local transport options?",
    answer: "You can hire three-wheeler 'tuk-tuks' for short city trips. For scenic routes, the train is iconic (especially Kandy to Ella). For long-distance intercity travel, booking a private AC vehicle with a professional driver-guide is the safest and most comfortable option."
  },
  {
    question: "How can I customize my tour itinerary?",
    answer: "You can use our AI Travel Planner on this website to generate a customized day-by-day draft. For formal bookings, you can also contact our Galle office directly via WhatsApp (+94 711 275 414) to customize any tour package."
  },
  {
    question: "Can I get a local SIM card at the airport?",
    answer: "Yes, Dialog and Mobitel have counters in the Arrivals Lobby at Bandaranaike International Airport (CMB). You can purchase tourist data packages for around $10-$15 USD, which provide excellent 4G/5G coverage nationwide."
  },
  {
    question: "What power plug type is used in Sri Lanka?",
    answer: "Sri Lanka uses plug type D (three round pins in a triangle) and plug type G (three rectangular pins). The standard voltage is 230V. We recommend carrying a universal adapter."
  },
  {
    question: "Are there any vaccination requirements?",
    answer: "No mandatory vaccinations are required for entry unless you are traveling from a yellow fever zone. We advise standard travel vaccines such as Hepatitis A, Tetanus, and Typhoid."
  },
  {
    question: "What should I pack for my trip?",
    answer: "Pack light, breathable cotton clothing for warm coastal regions. Bring a light sweater or fleece for the cooler tea highlands (Ella/Nuwara Eliya). Modest clothing (covering shoulders and knees) is mandatory when entering Buddhist and Hindu temples."
  }
];

export default function FAQSection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const toggleFAQ = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className="relative py-24 bg-[#0d0d0d] overflow-hidden">
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-teal/5 blur-[160px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-6 md:px-12 max-w-4xl">
        <SectionTitle
          title="Frequently Asked Questions"
          subtitle="Everything you need to know about planning your premium vacation in Sri Lanka."
        />

        {/* Search Input */}
        <div className="relative mb-10 w-full max-w-md mx-auto">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl bg-white/5 border border-white/10 px-5 py-3.5 pl-12 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gold transition"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        </div>

        {/* FAQ List */}
        <div className="flex flex-col gap-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-3xl border border-white/5 bg-dark transition duration-300 hover:border-white/10"
                >
                  <button
                    onClick={() => toggleFAQ(idx)}
                    className="flex w-full items-center justify-between p-6 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle size={18} className="text-gold shrink-0" />
                      <span className="font-semibold text-white font-inter text-base md:text-lg">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`text-gray-500 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-gold' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-0 border-t border-white/5">
                          <p className="font-inter text-sm md:text-base text-gray-400 font-light leading-relaxed pt-4">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 text-gray-500 text-sm">
              No matching questions found. Try search keywords like "visa", "best time", or "currency".
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

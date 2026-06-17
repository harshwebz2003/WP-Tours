"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import SectionTitle from '@/components/ui/SectionTitle';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-black py-16 min-h-screen">
      <div className="container mx-auto px-6 md:px-12 max-w-5xl">
        <SectionTitle
          title="Contact Us"
          subtitle="Get in touch with our Galle headquarters. We typically reply instantly via phone or WhatsApp."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Company Details Panel */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="glass rounded-3xl p-6 md:p-8 border border-white/5 flex flex-col gap-6 h-full justify-between">
              <div className="flex flex-col gap-5">
                <span className="text-xs font-bold text-gold tracking-widest uppercase">Galle Office</span>
                <h3 className="font-playfair text-xl md:text-2xl font-bold text-white leading-tight">
                  WP Tours & Travels
                </h3>

                {/* Glowing Online Status Indicator */}
                <div className="flex items-center gap-2 rounded-2xl bg-green-500/10 border border-green-500/20 px-3.5 py-1.5 self-start">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs font-semibold text-green-400">Agent Online Now (24/7)</span>
                </div>
              </div>

              {/* Contacts */}
              <div className="flex flex-col gap-4 mt-4">
                <div className="flex items-start gap-3.5 text-gray-400 text-sm">
                  <MapPin className="text-teal mt-0.5 shrink-0" size={18} />
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">Office Address</span>
                    <span>Walahanduwa, Galle, Sri Lanka 80000</span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 text-gray-400 text-sm">
                  <Phone className="text-teal mt-0.5 shrink-0" size={18} />
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">Phone Numbers</span>
                    <a href="tel:+94711275414" className="hover:text-gold transition">Primary: +94 711 275 414</a>
                    <a href="tel:0711275414" className="hover:text-gold transition">Secondary: 071 127 5414</a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 text-gray-400 text-sm">
                  <Mail className="text-teal mt-0.5 shrink-0" size={18} />
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">Email Address</span>
                    <a href="mailto:wasanthawasantha364@gmail.com" className="hover:text-gold transition">wasanthawasantha364@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 text-gray-400 text-sm">
                  <Clock className="text-teal mt-0.5 shrink-0" size={18} />
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">Working Hours</span>
                    <span>Always Open (24 Hours / 7 Days a week)</span>
                  </div>
                </div>
              </div>

              {/* Chat CTA */}
              <a
                href="https://wa.me/94711275414?text=Hello%20WP%20Tours%20and%20Travels!%20I%20would%20like%20to%20inquire%20about%20your%20Sri%20Lanka%20travel%20services."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-gold py-3 text-center text-sm font-semibold text-black hover:bg-white transition-all duration-300 shadow-md"
              >
                <MessageSquare size={16} />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Form Panel */}
          <div className="lg:col-span-7">
            <div className="glass rounded-3xl p-6 md:p-8 border border-white/5 h-full">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center text-center h-full py-16 gap-4 text-teal"
                >
                  <CheckCircle2 size={48} className="animate-bounce" />
                  <h4 className="font-playfair text-xl font-bold text-white">Message Sent!</h4>
                  <p className="font-inter text-xs text-gray-400 max-w-xs leading-relaxed">
                    Thank you for contacting WP Tours & Travels. Our Galle team has received your message and will email you back shortly.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5 h-full justify-between">
                  <div className="flex flex-col gap-4">
                    <span className="text-xs font-bold text-teal tracking-widest uppercase">Inquiry Form</span>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-gray-400 font-medium">Your Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-gold transition"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-gray-400 font-medium">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-gold transition"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-gray-400 font-medium">Your Message</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Detail your group size, travel plans, or general inquiries..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-gold transition resize-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-6 rounded-2xl bg-teal hover:bg-white text-white hover:text-black font-semibold py-3.5 transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <Send size={15} />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

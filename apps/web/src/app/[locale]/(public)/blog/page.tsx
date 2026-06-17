"use client";

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '@/components/ui/SectionTitle';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search, Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  author: string;
  tags: string[];
  createdAt: string;
}

const LOCAL_FALLBACK: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Ultimate 10-Day Sri Lanka Travel Itinerary',
    slug: 'ultimate-10-day-sri-lanka-travel-itinerary',
    excerpt: 'Everything you need to plan your first 10-day trip to Sri Lanka. Cover ancient ruins, tea estates, safaris, and beach clubs.',
    coverImage: 'https://images.unsplash.com/photo-1588598130764-3be868a88706?auto=format&fit=crop&q=80&w=800',
    author: 'WP Tours Team',
    tags: ['Itinerary', 'Adventure'],
    createdAt: '2026-06-10T10:00:00.000Z',
  },
  {
    id: 'blog-2',
    title: 'Tips for Spotting Leopards in Yala National Park',
    slug: 'tips-for-spotting-leopards-in-yala-national-park',
    excerpt: 'How to maximize your chances of photographing leopards, elephants, and rare birds inside Yala National Park.',
    coverImage: 'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800',
    author: 'WP Guide',
    tags: ['Wildlife', 'Safari'],
    createdAt: '2026-06-12T10:00:00.000Z',
  },
];

const TAGS = ['ALL', 'Itinerary', 'Adventure', 'Wildlife', 'Safari', 'Tips', 'Culture'];

export default function BlogPage() {
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('ALL');

  const { data: response, isLoading } = useQuery({
    queryKey: ['all-blogs'],
    queryFn: () => apiGet<{ blogs: BlogPost[] }>('/blogs'),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const blogs = response?.data?.blogs || LOCAL_FALLBACK;

  const filtered = blogs.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(search.toLowerCase()) ||
                          post.excerpt?.toLowerCase().includes(search.toLowerCase());
    const matchesTag = activeTag === 'ALL' || post.tags.includes(activeTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="bg-black py-12 min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionTitle
          title="Sri Lanka Travel Blog"
          subtitle="Discover expert guides, destination reviews, travel checklists and visual inspirations for Sri Lanka."
        />

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-6 items-center justify-between mb-12 max-w-5xl mx-auto bg-white/5 border border-white/5 rounded-3xl p-6">
          {/* Search */}
          <div className="relative w-full lg:max-w-xs">
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl bg-[#121212]/50 border border-white/10 px-4 py-3 pl-11 text-xs text-white focus:outline-none focus:border-gold transition"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 justify-center">
            {TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition ${
                  activeTag === tag
                    ? 'bg-gold text-black font-bold'
                    : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Grid display */}
        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filtered.map((post, idx) => {
                  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <motion.article
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                      whileHover={{ y: -6 }}
                      key={post.id}
                      className="group flex flex-col sm:flex-row rounded-3xl overflow-hidden bg-dark border border-white/5 shadow-glass-md transition-all duration-300 hover:border-gold/20"
                    >
                      {/* Image */}
                      <div className="relative h-44 sm:h-full sm:w-2/5 min-h-[160px] overflow-hidden shrink-0">
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(max-w-768px) 100vw, 20vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 flex-col p-5 justify-between gap-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex gap-1.5 flex-wrap">
                            {post.tags.map((t, i) => (
                              <span key={i} className="text-[9px] font-bold text-gold uppercase tracking-wider">
                                #{t}
                              </span>
                            ))}
                          </div>

                          <h3 className="font-playfair text-base font-bold text-white group-hover:text-gold transition-colors duration-300 leading-snug line-clamp-2">
                            {post.title}
                          </h3>

                          <p className="font-inter text-xs text-gray-400 font-light leading-relaxed line-clamp-2">
                            {post.excerpt}
                          </p>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-white/5 pt-3.5 mt-auto">
                          <div className="flex items-center gap-2.5 text-gray-500 text-[9px] uppercase font-bold">
                            <span className="flex items-center gap-1">
                              <Calendar size={10} className="text-teal" />
                              {formattedDate}
                            </span>
                            <span className="flex items-center gap-1">
                              <User size={10} className="text-teal" />
                              {post.author}
                            </span>
                          </div>

                          <Link
                            href={`/blog/${post.slug}`}
                            className="flex items-center gap-0.5 text-xs font-semibold text-gold hover:text-white transition"
                          >
                            Read
                            <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 text-gray-500 text-sm">
                No blog posts match your tags or search queries. Try checking other categories.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

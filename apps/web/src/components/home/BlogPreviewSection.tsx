"use client";

import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import SectionTitle from '../ui/SectionTitle';
import LoadingSpinner from '../ui/LoadingSpinner';
import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { Calendar, User, ArrowRight } from 'lucide-react';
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

const LOCAL_FALLBACK_BLOGS: BlogPost[] = [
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

export default function BlogPreviewSection() {
  const { data: response, isLoading } = useQuery({
    queryKey: ['featured-blogs'],
    queryFn: () => apiGet<{ blogs: BlogPost[] }>('/blogs/featured'),
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const blogs = response?.data?.blogs || LOCAL_FALLBACK_BLOGS;

  return (
    <section className="relative py-24 bg-[#0d0d0d] overflow-hidden">
      <div className="container relative z-10 mx-auto px-6 md:px-12">
        <SectionTitle
          title="From the Travel Blog"
          subtitle="Explore Sri Lanka through the eyes of our travel experts. Expert tips, packing guides, and scenic details."
        />

        {isLoading && !response ? (
          <div className="flex h-60 items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-14">
            {/* Grid of posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
              {blogs.slice(0, 2).map((post, idx) => {
                const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                return (
                  <motion.article
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    whileHover={{ y: -8 }}
                    key={post.id}
                    className="group flex flex-col md:flex-row rounded-3xl overflow-hidden bg-dark border border-white/5 shadow-glass-md transition-all duration-300 hover:border-gold/20"
                  >
                    {/* Cover Image */}
                    <div className="relative h-48 md:h-full md:w-2/5 min-h-[190px] overflow-hidden shrink-0">
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-w-768px) 100vw, 20vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/30" />
                    </div>

                    {/* Meta & Details */}
                    <div className="flex flex-1 flex-col p-6 justify-between gap-4">
                      <div className="flex flex-col gap-2">
                        {/* Tags */}
                        <div className="flex gap-1.5 flex-wrap">
                          {post.tags.map((tag, i) => (
                            <span key={i} className="text-[10px] font-semibold text-gold tracking-widest uppercase">
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Title */}
                        <h3 className="font-playfair text-lg font-bold text-white group-hover:text-gold transition-colors duration-300 leading-snug">
                          {post.title}
                        </h3>

                        {/* Excerpt */}
                        <p className="font-inter text-xs text-gray-400 font-light leading-relaxed line-clamp-2">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                        <div className="flex items-center gap-3 text-gray-500 text-[10px] uppercase font-semibold">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} className="text-teal" />
                            {formattedDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={11} className="text-teal" />
                            {post.author}
                          </span>
                        </div>

                        <Link
                          href={`/blog/${post.slug}`}
                          className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-white transition"
                        >
                          Read
                          <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* View all blogs */}
            <Link
              href="/blog"
              className="glass-premium hover:bg-gold rounded-full px-8 py-3.5 text-sm font-semibold text-white hover:text-black tracking-wider uppercase border border-white/10 hover:border-gold transition-all duration-300"
            >
              Explore All Articles
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

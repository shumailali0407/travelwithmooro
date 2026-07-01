'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, MapPin, Clock, Users, Star, ArrowRight, Flame, X } from 'lucide-react';
import { cn, formatCurrency, getDifficultyColor } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { Trip } from '@/types';
const difficulties = ['all', 'easy', 'moderate', 'challenging', 'extreme'];
const durations = [
  { label: 'All', value: 'all' },
  { label: '1–4 Days', value: '1-4' },
  { label: '5–7 Days', value: '5-7' },
  { label: '8+ Days', value: '8+' },
];

export function TripsContent() {
  const [allTrips, setAllTrips] = useState<Partial<Trip>[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [duration, setDuration] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100000);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('trips')
      .select('id, title, slug, cover_image, price, discounted_price, duration_days, seats_available, departure_date, difficulty, is_featured, is_trending, destinations(name)')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setFetchError(error.message);
        setAllTrips((data as Partial<Trip>[]) ?? []);
        setLoadingTrips(false);
      });
  }, []);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  const filtered = useMemo(() => {
    let trips = [...allTrips];

    if (search) {
      trips = trips.filter(
        (t) =>
          t.title?.toLowerCase().includes(search.toLowerCase()) ||
          t.destination?.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (difficulty !== 'all') trips = trips.filter((t) => t.difficulty === difficulty);
    if (duration !== 'all') {
      trips = trips.filter((t) => {
        const d = t.duration_days || 0;
        if (duration === '1-4') return d <= 4;
        if (duration === '5-7') return d >= 5 && d <= 7;
        if (duration === '8+') return d >= 8;
        return true;
      });
    }
    trips = trips.filter((t) => (t.discounted_price || t.price || 0) <= maxPrice);

    if (sortBy === 'price-asc') trips.sort((a, b) => (a.discounted_price || a.price || 0) - (b.discounted_price || b.price || 0));
    else if (sortBy === 'price-desc') trips.sort((a, b) => (b.discounted_price || b.price || 0) - (a.discounted_price || a.price || 0));
    else if (sortBy === 'rating') trips.sort((a, b) => (b._avg_rating || 0) - (a._avg_rating || 0));
    else trips.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));

    return trips;
  }, [allTrips, search, difficulty, duration, maxPrice, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* Page Header */}
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-emerald-900 text-white py-16 px-4">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <span className="text-blue-300 font-semibold text-sm uppercase tracking-widest">Explore Pakistan</span>
            <h1 className="heading-xl text-white mt-2 mb-4">All Tours & Adventures</h1>
            <p className="text-blue-200 max-w-xl mx-auto">
              Discover our complete collection of expertly guided tours across northern Pakistan.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search destinations, trip names..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-700 dark:text-gray-300"
          >
            <option value="featured">Featured First</option>
            <option value="rating">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-5"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Difficulty</label>
              <div className="flex flex-wrap gap-2">
                {difficulties.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors',
                      difficulty === d
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Duration</label>
              <div className="flex flex-wrap gap-2">
                {durations.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setDuration(d.value)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                      duration === d.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    )}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Max Price: {formatCurrency(maxPrice)}
              </label>
              <input
                type="range"
                min={10000}
                max={100000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </motion.div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loadingTrips ? 'Loading trips...' : fetchError ? <span className="text-red-500">{fetchError}</span> : <>Showing <strong className="text-gray-900 dark:text-white">{filtered.length}</strong> trips</>}
          </p>
          {(search || difficulty !== 'all' || duration !== 'all') && (
            <button
              onClick={() => { setSearch(''); setDifficulty('all'); setDuration('all'); setMaxPrice(100000); }}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium"
            >
              <X className="w-3.5 h-3.5" /> Clear filters
            </button>
          )}
        </div>

        {/* Trips Grid */}
        {loadingTrips ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 animate-pulse">
                <div className="h-52 bg-gray-200 dark:bg-gray-800" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🏔️</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No trips found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters to find the perfect adventure.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((trip, i) => {
            const discountPct = trip.discounted_price ? Math.round(((trip.price! - trip.discounted_price) / trip.price!) * 100) : 0;
            return (
              <motion.article
                key={trip.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5 border border-gray-100 dark:border-gray-800"
              >
                <div className="relative h-52 img-hover-zoom">
                  <Image src={trip.cover_image?.startsWith('http') ? trip.cover_image : '/placeholder-trip.jpg'} alt={trip.title!} fill className="object-cover transition-transform duration-700" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {trip.is_trending && (
                    <span className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-orange-500 rounded-full text-white text-xs font-bold">
                      <Flame className="w-3 h-3" /> Trending
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-green-600 rounded-full text-white text-xs font-bold">{discountPct}% OFF</span>
                  )}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 glass px-2.5 py-1 rounded-full text-white text-xs border border-white/20">
                    <MapPin className="w-3 h-3" /> {(trip as any).destinations?.name ?? trip.destination?.name}
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                      <span className="text-xs font-bold text-gray-800 dark:text-white">{trip._avg_rating?.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({trip._review_count})</span>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', getDifficultyColor(trip.difficulty!))}>{trip.difficulty}</span>
                  </div>

                  <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">{trip.title}</h3>

                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{trip.duration_days}d</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{trip.seats_available} left</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      {trip.discounted_price ? (
                        <>
                          <div className="text-xs text-gray-400 line-through">{formatCurrency(trip.price!)}</div>
                          <div className="text-base font-extrabold text-gray-900 dark:text-white">{formatCurrency(trip.discounted_price)}</div>
                        </>
                      ) : (
                        <div className="text-base font-extrabold text-gray-900 dark:text-white">{formatCurrency(trip.price!)}</div>
                      )}
                      <div className="text-xs text-gray-400">per person</div>
                    </div>
                    <Link
                      href={`/trips/${trip.slug}`}
                      className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-xs font-bold hover:opacity-90 transition-opacity"
                    >
                      View <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
}

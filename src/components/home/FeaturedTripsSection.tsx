'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Star, MapPin, ArrowRight, Flame, Bookmark } from 'lucide-react';
import { cn, formatCurrency, getDifficultyColor } from '@/lib/utils';
import type { Trip } from '@/types';

// Placeholder featured trips (replaced by real data when Supabase is connected)
const placeholderTrips: Partial<Trip>[] = [
  {
    id: '1', title: 'Hunza Valley Jewels', slug: 'hunza-valley-jewels',
    short_description: 'Explore the crown jewel of Pakistan — Karimabad, Attabad Lake, and the ancient Baltit Fort.',
    price: 45000, discounted_price: 38000, duration_days: 7,
    seats_available: 8, seats_total: 20,
    departure_date: '2025-06-15', difficulty: 'moderate',
    cover_image: 'https://images.unsplash.com/photo-1585516482700-d3f1b7e5e3f3?w=800&q=80',
    destination: { name: 'Hunza Valley', slug: 'hunza-valley', id: '', region: 'Gilgit-Baltistan', description: null, cover_image: null, is_featured: true, created_at: '' },
    is_featured: true, is_trending: true, _avg_rating: 4.9, _review_count: 47,
    inclusions: [], exclusions: [], images: [], itinerary: [], faqs: [], packing_checklist: [],
    status: 'published', created_at: '', updated_at: '',
  },
  {
    id: '2', title: 'Fairy Meadows Trek', slug: 'fairy-meadows-trek',
    short_description: 'Sleep under the stars at the base of Nanga Parbat, the world\'s 9th highest mountain.',
    price: 35000, discounted_price: null, duration_days: 5,
    seats_available: 5, seats_total: 15,
    departure_date: '2025-07-01', difficulty: 'challenging',
    cover_image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    destination: { name: 'Fairy Meadows', slug: 'fairy-meadows', id: '', region: 'Gilgit-Baltistan', description: null, cover_image: null, is_featured: true, created_at: '' },
    is_featured: true, is_trending: false, _avg_rating: 4.8, _review_count: 32,
    inclusions: [], exclusions: [], images: [], itinerary: [], faqs: [], packing_checklist: [],
    status: 'published', created_at: '', updated_at: '',
  },
  {
    id: '3', title: 'Skardu & Deosai Adventure', slug: 'skardu-deosai-adventure',
    short_description: 'Conquer the highest plateau in the world and witness the might of Karakoram mountains.',
    price: 55000, discounted_price: 49000, duration_days: 9,
    seats_available: 12, seats_total: 20,
    departure_date: '2025-07-20', difficulty: 'moderate',
    cover_image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    destination: { name: 'Skardu', slug: 'skardu', id: '', region: 'Gilgit-Baltistan', description: null, cover_image: null, is_featured: true, created_at: '' },
    is_featured: true, is_trending: true, _avg_rating: 5.0, _review_count: 28,
    inclusions: [], exclusions: [], images: [], itinerary: [], faqs: [], packing_checklist: [],
    status: 'published', created_at: '', updated_at: '',
  },
  {
    id: '4', title: 'Swat Valley Explorer', slug: 'swat-valley-explorer',
    short_description: 'The Switzerland of Pakistan awaits — green meadows, crystal rivers, and warm local culture.',
    price: 25000, discounted_price: null, duration_days: 4,
    seats_available: 15, seats_total: 25,
    departure_date: '2025-08-05', difficulty: 'easy',
    cover_image: 'https://images.unsplash.com/photo-1570641963303-92ce4845ed4c?w=800&q=80',
    destination: { name: 'Swat Valley', slug: 'swat-valley', id: '', region: 'KPK', description: null, cover_image: null, is_featured: true, created_at: '' },
    is_featured: true, is_trending: false, _avg_rating: 4.7, _review_count: 55,
    inclusions: [], exclusions: [], images: [], itinerary: [], faqs: [], packing_checklist: [],
    status: 'published', created_at: '', updated_at: '',
  },
];

function TripCard({ trip, index }: { trip: Partial<Trip>; index: number }) {
  const discountPct = trip.discounted_price
    ? Math.round(((trip.price! - trip.discounted_price) / trip.price!) * 100)
    : 0;
  const seatsLeft = trip.seats_available || 0;
  const isLowSeats = seatsLeft <= 5;

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 dark:border-gray-800"
    >
      {/* Image */}
      <div className="relative h-56 img-hover-zoom">
        <Image
          src={trip.cover_image!}
          alt={trip.title!}
          fill
          className="object-cover transition-transform duration-700"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {trip.is_trending && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-orange-500 rounded-full text-white text-xs font-bold">
              <Flame className="w-3 h-3" /> Trending
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2.5 py-1 bg-green-600 rounded-full text-white text-xs font-bold">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button className="absolute top-3 right-3 w-8 h-8 glass rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
          <Bookmark className="w-4 h-4 text-white" />
        </button>

        {/* Destination Tag */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 glass px-2.5 py-1 rounded-full text-white text-xs border border-white/20">
          <MapPin className="w-3 h-3" />
          {trip.destination?.name}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm font-bold text-gray-900 dark:text-white">{trip._avg_rating?.toFixed(1)}</span>
          <span className="text-xs text-gray-400">({trip._review_count} reviews)</span>
          <span className={cn('ml-auto px-2 py-0.5 rounded-full text-xs font-semibold', getDifficultyColor(trip.difficulty!))}>
            {trip.difficulty}
          </span>
        </div>

        <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
          {trip.title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{trip.short_description}</p>

        {/* Trip Info */}
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {trip.duration_days} days
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {trip.departure_date ? new Date(trip.departure_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBD'}
          </div>
          <div className={cn('flex items-center gap-1 font-semibold', isLowSeats ? 'text-red-500' : 'text-emerald-600')}>
            <Users className="w-3.5 h-3.5" />
            {seatsLeft} seats left
          </div>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div>
            {trip.discounted_price ? (
              <>
                <span className="text-xs text-gray-400 line-through block">
                  {formatCurrency(trip.price!)}
                </span>
                <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                  {formatCurrency(trip.discounted_price)}
                </span>
              </>
            ) : (
              <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                {formatCurrency(trip.price!)}
              </span>
            )}
            <span className="text-xs text-gray-400 block">per person</span>
          </div>
          <Link
            href={`/trips/${trip.slug}`}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-semibold hover:opacity-90 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-blue-500/20"
          >
            Book Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function FeaturedTripsSection({ trips }: { trips?: Partial<Trip>[] }) {
  const displayTrips = trips || placeholderTrips;

  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-950">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
        >
          <div>
            <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest">Featured Trips</span>
            <h2 className="heading-xl text-gray-900 dark:text-white mt-2">Handpicked Adventures</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl">
              Expertly curated tours that promise extraordinary experiences and lifelong memories.
            </p>
          </div>
          <Link
            href="/trips"
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold hover:gap-3 transition-all shrink-0"
          >
            View All Trips <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayTrips.map((trip, i) => (
            <TripCard key={trip.id} trip={trip} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Star, Calendar, CheckCircle, XCircle, ChevronDown, Share2, Bookmark, ArrowRight, Mountain, Thermometer, Package } from 'lucide-react';
import { cn, formatCurrency, getDifficultyColor, formatDate } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { Trip } from '@/types';

export function TripDetailContent({ slug }: { slug: string }) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeDay, setActiveDay] = useState<number | null>(1);
  const [seats, setSeats] = useState(1);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('trips')
      .select('*, destinations(name, region)')
      .eq('slug', slug)
      .eq('status', 'published')
      .single()
      .then(({ data }) => {
        if (data) {
          // Normalize the destinations join into destination
          setTrip({ ...data, destination: (data as any).destinations } as Trip);
        }
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500">Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl">🏔️</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trip Not Found</h1>
          <p className="text-gray-500">This trip may have been removed or is not yet published.</p>
          <Link href="/trips" className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 rounded-xl text-white font-semibold">
            Browse All Trips
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = (trip.discounted_price || trip.price) * seats;
  const advancePayment = Math.ceil(totalPrice * 0.5);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Hero Banner */}
      <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
        <Image src={trip.cover_image?.startsWith('http') ? trip.cover_image : '/placeholder-trip.jpg'} alt={trip.title} fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="container-custom">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 px-3 py-1 glass border border-white/20 rounded-full text-white text-xs font-semibold">
                <MapPin className="w-3 h-3" /> {trip.destination?.name}{trip.destination?.region ? `, ${trip.destination.region}` : ''}
              </span>
              <span className={cn('px-3 py-1 rounded-full text-xs font-semibold', getDifficultyColor(trip.difficulty))}>
                {trip.difficulty}
              </span>
            </div>
            <h1 className="heading-lg text-white mb-2">{trip.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {trip.duration_days} Days</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {trip.seats_available} seats left</span>
              {(trip as any)._avg_rating && <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /> {(trip as any)._avg_rating} ({(trip as any)._review_count} reviews)</span>}
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {formatDate(trip.departure_date)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="flex gap-1 bg-white dark:bg-gray-900 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-x-auto">
              {['overview', 'itinerary', 'inclusions', 'gallery', 'reviews', 'faqs'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex-1 min-w-max px-4 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all',
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About This Trip</h2>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{trip.full_description}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: Clock, label: 'Duration', value: `${trip.duration_days} Days` },
                    { icon: Mountain, label: 'Difficulty', value: trip.difficulty },
                    { icon: Users, label: 'Group Size', value: `Max ${trip.seats_total}` },
                    { icon: Thermometer, label: 'Weather', value: '15–25°C' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 text-center">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
                      <div className="text-sm font-bold text-gray-900 dark:text-white capitalize">{value}</div>
                    </div>
                  ))}
                </div>

                {/* Packing Checklist */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" /> Packing Checklist
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {trip.packing_checklist.map((item) => (
                      <div key={item} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'itinerary' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {trip.itinerary.map((day) => (
                  <div key={day.day} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <button
                      onClick={() => setActiveDay(activeDay === day.day ? null : day.day)}
                      className="w-full flex items-center justify-between p-5 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-sm">
                          {day.day}
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">Day {day.day}</div>
                          <div className="font-semibold text-gray-900 dark:text-white">{day.title}</div>
                        </div>
                      </div>
                      <ChevronDown className={cn('w-5 h-5 text-gray-400 transition-transform', activeDay === day.day && 'rotate-180')} />
                    </button>
                    {activeDay === day.day && (
                      <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-800 pt-4">
                        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-2">{day.description}</p>
                        {day.accommodation && (
                          <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
                            <Mountain className="w-3.5 h-3.5" />
                            <span><strong>Stay:</strong> {day.accommodation}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'inclusions' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid sm:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-emerald-600">
                    <CheckCircle className="w-5 h-5" /> Included
                  </h3>
                  <ul className="space-y-2">
                    {trip.inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-red-500">
                    <XCircle className="w-5 h-5" /> Not Included
                  </h3>
                  <ul className="space-y-2">
                    {trip.exclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {activeTab === 'gallery' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-3">
                {trip.images.map((img, i) => (
                  <div key={i} className={cn('relative rounded-2xl overflow-hidden img-hover-zoom', i === 0 ? 'col-span-2 h-80' : 'h-52')}>
                    <Image src={img} alt={`Gallery ${i + 1}`} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'faqs' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {trip.faqs.map((faq) => (
                  <div key={faq.question} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{faq.question}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{faq.answer}</p>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 text-center">
                <Star className="w-12 h-12 text-yellow-400 fill-yellow-400 mx-auto mb-3" />
                <div className="text-5xl font-black text-gray-900 dark:text-white mb-1">{(trip as any)._avg_rating ?? '—'}</div>
                <div className="text-gray-500 dark:text-gray-400 mb-6">{(trip as any)._review_count ?? 0} verified reviews</div>
                <Link href={`/trips/${slug}/book`} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-sm">
                  Book This Trip to Leave a Review
                </Link>
              </motion.div>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-xl">
                {/* Price */}
                <div className="mb-5">
                  {trip.discounted_price ? (
                    <>
                      <div className="text-gray-400 line-through text-sm">{formatCurrency(trip.price)}</div>
                      <div className="text-3xl font-black text-gray-900 dark:text-white">{formatCurrency(trip.discounted_price)}</div>
                    </>
                  ) : (
                    <div className="text-3xl font-black text-gray-900 dark:text-white">{formatCurrency(trip.price)}</div>
                  )}
                  <div className="text-sm text-gray-500 dark:text-gray-400">per person</div>
                </div>

                {/* Seats Selector */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Number of Seats</label>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setSeats(Math.max(1, seats - 1))} className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">-</button>
                    <span className="flex-1 text-center font-bold text-lg text-gray-900 dark:text-white">{seats}</span>
                    <button onClick={() => setSeats(Math.min(trip.seats_available, seats + 1))} className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">+</button>
                  </div>
                </div>

                {/* Price Summary */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-5 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">{formatCurrency(trip.discounted_price || trip.price)} × {seats}</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-gray-200 dark:border-gray-700 pt-2">
                    <span className="text-gray-500 dark:text-gray-400">50% Advance Option</span>
                    <span className="font-semibold text-emerald-600">{formatCurrency(advancePayment)}</span>
                  </div>
                </div>

                {/* CTA */}
                <Link
                  href={`/trips/${slug}/book?seats=${seats}`}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/25 mb-3"
                >
                  Book This Trip <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex gap-3">
                  <button className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Bookmark className="w-4 h-4" /> Save
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                </div>
              </div>

              {/* Quick Trip Facts */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">Quick Facts</h3>
                <div className="space-y-2.5">
                  {[
                    { label: 'Departure', value: formatDate(trip.departure_date) },
                    { label: 'Return', value: formatDate(trip.return_date) },
                    { label: 'Payment Deadline', value: formatDate(trip.payment_deadline) },
                    { label: 'Trip Type', value: trip.trip_type },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-gray-500 dark:text-gray-400">{label}</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

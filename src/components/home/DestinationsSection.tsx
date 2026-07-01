'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';

const destinations = [
  {
    name: 'Hunza Valley',
    slug: 'hunza-valley',
    region: 'Gilgit-Baltistan',
    image: 'https://images.unsplash.com/photo-1585516482700-d3f1b7e5e3f3?w=800&q=80',
    tours: 12,
    highlight: 'Karimabad, Attabad Lake, Passu Cones',
  },
  {
    name: 'Skardu',
    slug: 'skardu',
    region: 'Gilgit-Baltistan',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    tours: 9,
    highlight: 'K2, Deosai, Shangrila Resort',
  },
  {
    name: 'Fairy Meadows',
    slug: 'fairy-meadows',
    region: 'Gilgit-Baltistan',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    tours: 6,
    highlight: 'Nanga Parbat Base Camp, Alpine Meadows',
  },
  {
    name: 'Swat Valley',
    slug: 'swat-valley',
    region: 'Khyber Pakhtunkhwa',
    image: 'https://images.unsplash.com/photo-1570641963303-92ce4845ed4c?w=800&q=80',
    tours: 8,
    highlight: 'Kalam, Malam Jabba, Mahodand Lake',
  },
  {
    name: 'Naran Kaghan',
    slug: 'naran-kaghan',
    region: 'Khyber Pakhtunkhwa',
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80',
    tours: 7,
    highlight: 'Lake Saif ul Malook, Lulusar Lake',
  },
  {
    name: 'Kashmir',
    slug: 'kashmir',
    region: 'Azad Kashmir',
    image: 'https://images.unsplash.com/photo-1545816250-75f5ac17b98d?w=800&q=80',
    tours: 5,
    highlight: 'Neelum Valley, Muzaffarabad, Ratti Gali',
  },
];

export function DestinationsSection() {
  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
        >
          <div>
            <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest">Explore Pakistan</span>
            <h2 className="heading-xl text-gray-900 dark:text-white mt-2">Top Destinations</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl">
              From the towering peaks of Karakoram to the emerald valleys of KPK — discover paradise.
            </p>
          </div>
          <Link
            href="/trips"
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold hover:gap-3 transition-all"
          >
            View All Destinations <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link href={`/trips?destination=${dest.slug}`} className="group block">
                <div className="relative h-80 rounded-3xl overflow-hidden img-hover-zoom">
                  <Image
                    src={dest.image}
                    alt={dest.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 gradient-card-overlay" />

                  {/* Tours Badge */}
                  <div className="absolute top-4 right-4 px-3 py-1.5 glass rounded-xl text-white text-xs font-semibold border border-white/20">
                    {dest.tours} Tours
                  </div>

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <div className="flex items-center gap-1.5 text-xs text-gray-300 mb-2">
                      <MapPin className="w-3 h-3" />
                      {dest.region}
                    </div>
                    <h3 className="text-2xl font-bold mb-1 group-hover:text-blue-300 transition-colors">{dest.name}</h3>
                    <p className="text-xs text-gray-300 line-clamp-1">{dest.highlight}</p>

                    {/* Explore button appears on hover */}
                    <div className="flex items-center gap-2 mt-3 text-sm font-semibold text-blue-300 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      Explore Tours <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

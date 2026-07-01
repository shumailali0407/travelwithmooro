'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import CountUp from 'react-countup';
import { Users, MapPin, Star, Clock, Award, TrendingUp } from 'lucide-react';

const stats = [
  { icon: Users, value: 5000, suffix: '+', label: 'Happy Travelers', color: 'from-blue-500 to-blue-700' },
  { icon: MapPin, value: 50, suffix: '+', label: 'Destinations', color: 'from-emerald-500 to-emerald-700' },
  { icon: Star, value: 4.9, suffix: '/5', label: 'Average Rating', decimals: 1, color: 'from-yellow-500 to-orange-500' },
  { icon: Clock, value: 8, suffix: ' Yrs', label: 'Experience', color: 'from-purple-500 to-purple-700' },
  { icon: Award, value: 200, suffix: '+', label: 'Tours Completed', color: 'from-pink-500 to-rose-500' },
  { icon: TrendingUp, value: 98, suffix: '%', label: 'Satisfaction Rate', color: 'from-teal-500 to-teal-700' },
];

function StatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 dark:border-gray-800"
    >
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        <stat.icon className="w-6 h-6 text-white" />
      </div>
      <div className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">
        {isInView && (
          <CountUp
            end={stat.value}
            duration={2}
            decimals={stat.decimals || 0}
            separator=","
            suffix={stat.suffix}
          />
        )}
      </div>
      <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">{stat.label}</div>
    </motion.div>
  );
}

export function StatsSection() {
  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-950">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest">Our Impact</span>
          <h2 className="heading-xl text-gray-900 dark:text-white mt-2 mb-4">Numbers That Tell Our Story</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Eight years of crafting unforgettable adventures across northern Pakistan&apos;s most spectacular landscapes.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

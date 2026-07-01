'use client';

import { motion } from 'framer-motion';
import { Shield, Headphones, Map, Users, Star, CreditCard } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Safe & Secure',
    description: 'All our tours follow strict safety protocols. Our guides are certified first-aid providers.',
    color: 'from-blue-500 to-blue-700',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our dedicated support team is available round the clock for any assistance during your trip.',
    color: 'from-emerald-500 to-emerald-700',
  },
  {
    icon: Map,
    title: 'Expert Guides',
    description: 'Local guides with years of experience who know every hidden gem and secret trail.',
    color: 'from-purple-500 to-purple-700',
  },
  {
    icon: Users,
    title: 'Small Groups',
    description: 'We keep groups small for personalized attention and a more intimate adventure experience.',
    color: 'from-orange-500 to-orange-700',
  },
  {
    icon: Star,
    title: 'Premium Quality',
    description: 'Hand-picked accommodations, top-tier equipment, and gourmet local cuisine throughout.',
    color: 'from-pink-500 to-rose-700',
  },
  {
    icon: CreditCard,
    title: 'Easy Payment',
    description: 'Flexible payment options including 50% advance. Pay via Easypaisa or JazzCash.',
    color: 'from-teal-500 to-teal-700',
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest">Why Choose Us</span>
          <h2 className="heading-xl text-gray-900 dark:text-white mt-2 mb-4">The Travel With Mooro Difference</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            We don&apos;t just plan trips — we craft extraordinary adventures that transform your perspective of Pakistan.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 bg-gray-50 dark:bg-gray-950 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all duration-300"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-lg`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

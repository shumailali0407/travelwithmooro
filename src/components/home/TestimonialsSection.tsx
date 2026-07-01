'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Star, Quote } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

const testimonials = [
  {
    name: 'Ahmed Hassan',
    designation: 'Software Engineer, Karachi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    content: 'Travel With Mooro gave me the best experience of my life. The Hunza trip was beyond my imagination — crystal clear skies, warm hospitality, and professional guides throughout.',
    rating: 5,
    trip: 'Hunza Valley Explorer',
  },
  {
    name: 'Fatima Khan',
    designation: 'Doctor, Lahore',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=100&q=80',
    content: 'Fairy Meadows at night was like standing in the Milky Way. The team handled everything perfectly. I was worried about the trek but our guide was incredibly supportive!',
    rating: 5,
    trip: 'Fairy Meadows Trek',
  },
  {
    name: 'Usman Ali',
    designation: 'Businessman, Islamabad',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
    content: 'Skardu expedition was meticulously planned. The Deosai Plains drive was absolutely surreal — like driving on Mars! Will definitely book again for K2 base camp.',
    rating: 5,
    trip: 'Skardu & Deosai Adventure',
  },
  {
    name: 'Zara Malik',
    designation: 'Teacher, Rawalpindi',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
    content: 'The Swat tour was perfect for our family. Kids loved every moment, and we felt completely safe throughout. Professional, caring, and unforgettable memories were made.',
    rating: 5,
    trip: 'Swat Family Tour',
  },
  {
    name: 'Bilal Raza',
    designation: 'Architect, Peshawar',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
    content: 'Naran Kaghan is stunning, but with Travel With Mooro\'s expert guide, we discovered hidden spots that tourists never see. The photography opportunities were incredible.',
    rating: 5,
    trip: 'Naran Kaghan Discovery',
  },
  {
    name: 'Sana Qureshi',
    designation: 'Journalist, Karachi',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80',
    content: 'The attention to detail is remarkable. From hotel selection to route planning, everything was first class. Without doubt the best travel company in Pakistan.',
    rating: 5,
    trip: 'Kashmir Luxury Tour',
  },
];

export function TestimonialsSection() {
  return (
    <section className="section-padding bg-gradient-to-br from-gray-950 via-blue-950 to-gray-950 relative overflow-hidden">
      {/* Bg decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500 rounded-full blur-3xl" />
      </div>

      <div className="relative container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-blue-400 font-semibold text-sm uppercase tracking-widest">Testimonials</span>
          <h2 className="heading-xl text-white mt-2 mb-4">What Our Travelers Say</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Real stories from real adventurers who explored northern Pakistan with us.
          </p>
        </motion.div>

        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={24}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          className="pb-12"
        >
          {testimonials.map((t, i) => (
            <SwiperSlide key={t.name}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-dark rounded-3xl p-6 h-full border border-white/10"
              >
                {/* Quote */}
                <Quote className="w-8 h-8 text-blue-400 mb-4 opacity-60" />

                {/* Rating */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">&ldquo;{t.content}&rdquo;</p>

                {/* Trip badge */}
                <div className="inline-block px-2.5 py-1 bg-blue-900/50 border border-blue-700/50 rounded-lg text-blue-300 text-xs font-medium mb-4">
                  {t.trip}
                </div>

                {/* Author */}
                <div className="flex items-center gap-3 mt-auto">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden">
                    <Image src={t.avatar} alt={t.name} fill className="object-cover" sizes="40px" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">{t.name}</div>
                    <div className="text-gray-400 text-xs">{t.designation}</div>
                  </div>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}

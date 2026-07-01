'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { ChevronDown, Play, MapPin, Calendar, Users, Star, ArrowRight, Mountain, Compass, Shield, Clock, Award } from 'lucide-react';
import { ReactTyped } from 'react-typed';

const heroImages = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=90',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=90',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1920&q=90',
  'https://images.unsplash.com/photo-1682686578289-cf9c8c472d3b?w=1920&q=90',
];

export function HeroSection() {
  const [currentImage, setCurrentImage] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 200]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  // Auto-slide hero images
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section ref={containerRef} className="relative w-full h-screen min-h-[700px] overflow-hidden">
      {/* Background Images with Parallax */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImage}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0"
          style={{ y }}
        >
          <Image
            src={heroImages[currentImage]}
            alt="Northern Pakistan landscape"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70 z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent z-10" />

      {/* Mountain silhouette at bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto text-white dark:text-gray-950" preserveAspectRatio="none">
          <path d="M0,64L80,58.7C160,53,320,43,480,48C640,53,800,75,960,80C1120,85,1280,75,1360,69.3L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z" fill="currentColor"/>
        </svg>
      </div>

      {/* Hero Content */}
      <motion.div
        className="relative z-20 h-full flex flex-col items-center justify-center text-center text-white px-4"
        style={{ opacity }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20"
        >
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span>Pakistan&apos;s #1 Adventure Travel Brand</span>
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="heading-display text-white mb-4 max-w-5xl"
        >
          Explore The North With
          <br />
          <span className="gradient-text">Travel With Mooro</span>
        </motion.h1>

        {/* Dynamic Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-lg md:text-2xl text-gray-200 mb-8 font-light"
        >
          Discover&nbsp;
          <span className="text-blue-300 font-semibold">
            <ReactTyped
              strings={['Hunza Valley', 'Fairy Meadows', 'Skardu', 'Swat Valley', 'Naran Kaghan', 'Kashmir']}
              typeSpeed={60}
              backSpeed={40}
              loop
            />
          </span>
          &nbsp;with expert guides
        </motion.div>

        {/* Search / Quick Book */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="glass rounded-2xl p-4 mb-8 w-full max-w-3xl mx-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
              <MapPin className="w-5 h-5 text-blue-300 shrink-0" />
              <select className="bg-transparent text-white text-sm w-full outline-none cursor-pointer">
                <option value="" className="text-gray-800">Choose Destination</option>
                <option value="hunza" className="text-gray-800">Hunza Valley</option>
                <option value="skardu" className="text-gray-800">Skardu</option>
                <option value="fairy-meadows" className="text-gray-800">Fairy Meadows</option>
                <option value="swat" className="text-gray-800">Swat Valley</option>
                <option value="naran" className="text-gray-800">Naran Kaghan</option>
              </select>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
              <Calendar className="w-5 h-5 text-blue-300 shrink-0" />
              <input
                type="date"
                className="bg-transparent text-white text-sm w-full outline-none cursor-pointer [color-scheme:dark]"
                placeholder="Departure Date"
              />
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
              <Users className="w-5 h-5 text-blue-300 shrink-0" />
              <select className="bg-transparent text-white text-sm w-full outline-none cursor-pointer">
                <option value="" className="text-gray-800">Travelers</option>
                <option value="1" className="text-gray-800">1 Person</option>
                <option value="2" className="text-gray-800">2 People</option>
                <option value="3-5" className="text-gray-800">3–5 People</option>
                <option value="6+" className="text-gray-800">6+ People</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 items-center"
        >
          <Link
            href="/trips"
            className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-lg shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2"
          >
            Explore All Trips
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="flex items-center gap-3 px-8 py-4 glass rounded-2xl text-white font-semibold text-lg hover:bg-white/20 transition-all duration-300 border border-white/20">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Play className="w-4 h-4 fill-white translate-x-0.5" />
            </div>
            Watch Film
          </button>
        </motion.div>

        {/* Image dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="flex gap-2 mt-8"
        >
          {heroImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentImage(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === currentImage ? 'w-8 bg-blue-400' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ opacity }}
      >
        <span className="text-white/60 text-xs tracking-widest uppercase">Scroll</span>
        <ChevronDown className="w-5 h-5 text-white/60" />
      </motion.div>

      {/* Floating Stats Cards */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 hidden xl:block"
      >
        <div className="glass rounded-2xl p-4 text-white space-y-3">
          {[
            { icon: Users, value: '5,000+', label: 'Happy Travelers' },
            { icon: Mountain, value: '50+', label: 'Destinations' },
            { icon: Award, value: '8 Years', label: 'Experience' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/30 to-emerald-500/30 flex items-center justify-center">
                <Icon className="w-4 h-4 text-blue-300" />
              </div>
              <div>
                <div className="font-bold text-sm">{value}</div>
                <div className="text-xs text-gray-300">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

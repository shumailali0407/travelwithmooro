'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef } from 'react';

const parallaxSections = [
  {
    image: 'https://images.unsplash.com/photo-1682686578289-cf9c8c472d3b?w=1920&q=85',
    title: 'The World Above the Clouds',
    subtitle: 'Experience altitude like never before',
    accent: 'Hunza Valley',
  },
  {
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1920&q=85',
    title: 'Where Earth Touches the Sky',
    subtitle: 'Trek to places untouched by time',
    accent: 'Fairy Meadows',
  },
];

function ParallaxBlock({ section, index }: { section: typeof parallaxSections[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);

  return (
    <div ref={ref} className="relative h-[60vh] min-h-[400px] overflow-hidden">
      <motion.div className="absolute inset-0 scale-110" style={{ y }}>
        <Image
          src={section.image}
          alt={section.title}
          fill
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />

      <div className="relative h-full flex items-center">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={index % 2 === 0 ? 'max-w-lg' : 'max-w-lg ml-auto text-right'}
          >
            <span className="inline-block px-3 py-1 glass border border-white/20 rounded-full text-blue-300 text-sm font-semibold mb-4">
              {section.accent}
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
              {section.title}
            </h2>
            <p className="text-gray-300 text-lg">{section.subtitle}</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export function ParallaxSection() {
  return (
    <div className="relative">
      {parallaxSections.map((section, i) => (
        <ParallaxBlock key={section.accent} section={section} index={i} />
      ))}
    </div>
  );
}

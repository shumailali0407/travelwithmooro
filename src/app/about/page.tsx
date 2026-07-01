import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Mountain, Heart, Users, Star, Award, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us | Travel With Mooro',
  description: 'Learn about Travel With Mooro — your trusted guide to the mountains of northern Pakistan.',
};

const team = [
  { name: 'Mohammad Mooro', role: 'Founder & Lead Guide', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80', desc: '10+ years exploring every corner of northern Pakistan.' },
  { name: 'Aisha Khan', role: 'Operations Manager', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80', desc: 'Expert in logistics, ensuring every trip goes smoothly.' },
  { name: 'Bilal Ahmed', role: 'Senior Trek Guide', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80', desc: 'Certified mountaineer with deep knowledge of GB trails.' },
];

const values = [
  { icon: Heart, title: 'Passion for Pakistan', desc: 'We believe Pakistan\'s north is the most beautiful place on earth, and we want to share it.' },
  { icon: Users, title: 'Community First', desc: 'We support local guides, hotels, and communities in every destination we visit.' },
  { icon: Star, title: 'Excellence', desc: 'From transport to accommodation, we deliver premium quality at every touchpoint.' },
  { icon: Award, title: 'Safety Always', desc: 'Your safety is non-negotiable. All guides are first-aid certified and experienced.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <div className="relative h-[50vh] min-h-[360px] overflow-hidden">
        <Image src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=85" alt="Northern Pakistan" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div>
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-4">
              <Mountain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Our Story</h1>
            <p className="text-white/80 text-lg max-w-lg mx-auto">A team of mountain lovers dedicated to sharing the magic of northern Pakistan with the world.</p>
          </div>
        </div>
      </div>

      {/* Mission */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-custom max-w-3xl text-center">
          <h2 className="heading-lg text-gray-900 dark:text-white mb-6">Our Mission</h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
            Travel With Mooro was founded in 2016 with one simple dream: to give every Pakistani and international traveler the opportunity to experience the jaw-dropping beauty of Hunza, Skardu, Fairy Meadows, Swat, and beyond — safely, affordably, and unforgettably.
          </p>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            We combine the expertise of certified local guides, premium logistics, and genuine hospitality to craft journeys that go far beyond ordinary tourism. Every trip is designed to create memories that last a lifetime.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="heading-lg text-gray-900 dark:text-white">What We Stand For</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="heading-lg text-gray-900 dark:text-white">Meet the Team</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {team.map(({ name, role, image, desc }) => (
              <div key={name} className="text-center">
                <div className="relative w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 ring-4 ring-blue-100 dark:ring-blue-900">
                  <Image src={image} alt={name} fill className="object-cover" sizes="96px" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">{name}</h3>
                <p className="text-xs text-blue-600 font-semibold mb-2">{role}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-gradient-to-br from-blue-900 via-blue-800 to-emerald-900 text-white">
        <div className="container-custom text-center">
          <h2 className="heading-lg text-white mb-4">Ready to Explore with Us?</h2>
          <p className="text-blue-200 mb-8 max-w-lg mx-auto">Browse our curated tours and book the adventure of a lifetime.</p>
          <Link href="/trips" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 rounded-2xl font-bold hover:bg-blue-50 transition-colors shadow-xl">
            Explore All Tours <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

const faqs = [
  {
    q: 'What is included in the tour price?',
    a: 'Our tour price includes accommodation (hotels/camps), transportation in AC vehicles, professional guide fees, and selected meals as specified in each trip itinerary. Flights are not included unless stated.',
  },
  {
    q: 'Can I pay in installments?',
    a: 'Yes! We offer a 50% advance payment option. The remaining balance is due one week before the trip departure date. You\'ll receive an automatic reminder via email.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept Easypaisa and JazzCash. After payment, simply upload your transaction screenshot on the booking page. Our team verifies payments within 24 hours.',
  },
  {
    q: 'What is the cancellation policy?',
    a: 'Cancellations made 14+ days before departure receive a full refund. 7–14 days: 50% refund. Less than 7 days: no refund. However, we can transfer your booking to another trip date.',
  },
  {
    q: 'What fitness level is required?',
    a: 'Each trip has a difficulty rating from Easy to Extreme. Easy trips require no special fitness. Challenging/Extreme treks require prior trekking experience and good fitness level.',
  },
  {
    q: 'Is travel insurance included?',
    a: 'Travel insurance is not included but is strongly recommended for all trips, especially adventure/trekking tours. We can recommend reputable Pakistani insurance providers.',
  },
  {
    q: 'Can solo travelers join group tours?',
    a: 'Absolutely! We welcome solo travelers and match you with compatible groups. It\'s a great way to make new friends while exploring Pakistan.',
  },
  {
    q: 'What is the best time to visit northern Pakistan?',
    a: 'The main season runs from May to October. July–August is peak summer with the best weather for high-altitude treks. Some destinations like Hunza are beautiful even in spring (April).',
  },
];

function FaqItem({ faq, isOpen, onToggle }: { faq: typeof faqs[0]; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-left bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <span className="font-semibold text-gray-900 dark:text-white pr-4">{faq.q}</span>
        <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 text-gray-500 dark:text-gray-400 text-sm leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-4 bg-gray-50 dark:bg-gray-900">
              {faq.a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section-padding bg-gray-50 dark:bg-gray-950">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest">FAQ</span>
            <h2 className="heading-xl text-gray-900 dark:text-white mt-2 mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
              Everything you need to know before booking your adventure. Still have questions? WhatsApp us anytime.
            </p>

            <div className="mt-8 p-6 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-2xl text-white">
              <h3 className="font-bold text-lg mb-2">Still have questions?</h3>
              <p className="text-blue-100 text-sm mb-4">Our travel experts are ready to help you plan the perfect trip.</p>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') || '923001234567'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-3"
          >
            {faqs.map((faq, i) => (
              <FaqItem
                key={faq.q}
                faq={faq}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

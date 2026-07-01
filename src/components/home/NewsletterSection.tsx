'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // TODO: Connect to Supabase newsletter_subscriptions table
    await new Promise((r) => setTimeout(r, 1000));
    setSubscribed(true);
    setLoading(false);
    toast.success('Subscribed! Welcome to the Travel With Mooro community.');
  };

  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-emerald-700 rounded-3xl p-10 md:p-16 text-center overflow-hidden"
        >
          {/* Background blobs */}
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

          <div className="relative">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Get Exclusive Travel Deals
            </h2>
            <p className="text-blue-100 mb-8 max-w-md mx-auto">
              Subscribe to our newsletter and be the first to know about early bird discounts, new tours, and travel inspiration from northern Pakistan.
            </p>

            {subscribed ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center gap-3 text-white"
              >
                <CheckCircle className="w-6 h-6 text-emerald-300" />
                <span className="text-lg font-semibold">You&apos;re subscribed! Expect amazing content.</span>
              </motion.div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 px-5 py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-blue-200 focus:outline-none focus:border-white/50 transition-colors text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3.5 bg-white text-blue-700 rounded-2xl font-bold text-sm hover:bg-blue-50 transition-colors flex items-center gap-2 shrink-0 disabled:opacity-70"
                >
                  {loading ? 'Subscribing...' : (
                    <><span>Subscribe</span> <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            )}

            <p className="text-blue-200 text-xs mt-4">No spam, ever. Unsubscribe anytime.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

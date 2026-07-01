'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle, Upload, ArrowRight, ArrowLeft, User, Phone, CreditCard, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn, formatCurrency } from '@/lib/utils';

const travelerSchema = z.object({
  name: z.string().min(2, 'Required'),
  cnic: z.string().regex(/^\d{13}$/, '13 digits without dashes'),
  phone: z.string().min(10, 'Valid phone required'),
  emergency_contact: z.string().min(10, 'Required'),
});

const bookingSchema = z.object({
  travelers: z.array(travelerSchema),
  payment_type: z.enum(['full', 'advance']),
  payment_method: z.enum(['easypaisa', 'jazzcash']),
  payment_screenshot: z.any(),
  special_requests: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

const STEPS = ['Travelers', 'Review', 'Payment', 'Confirm'];

// Demo trip data
const trip = {
  id: '1', title: 'Hunza Valley Jewels', slug: 'hunza-valley-jewels',
  price: 45000, discounted_price: 38000, duration_days: 7,
  departure_date: '2025-06-15',
  cover_image: 'https://images.unsplash.com/photo-1585516482700-d3f1b7e5e3f3?w=400&q=80',
};

const PAYMENT_ACCOUNTS = {
  easypaisa: { number: process.env.NEXT_PUBLIC_EASYPAISA_ACCOUNT || '03001234567', name: 'Mooro Adventures' },
  jazzcash: { number: process.env.NEXT_PUBLIC_JAZZCASH_ACCOUNT || '03001234567', name: 'Mooro Adventures' },
};

export default function BookingPage({ params }: { params: Promise<{ tripId: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSeats = Number(searchParams.get('seats') || 1);

  const [step, setStep] = useState(0);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      travelers: Array.from({ length: initialSeats }, () => ({ name: '', cnic: '', phone: '', emergency_contact: '' })),
      payment_type: 'advance',
      payment_method: 'easypaisa',
    },
  });

  const { fields } = useFieldArray({ control, name: 'travelers' });
  const paymentType = watch('payment_type');
  const paymentMethod = watch('payment_method');

  const pricePerSeat = trip.discounted_price || trip.price;
  const totalPrice = pricePerSeat * initialSeats;
  const dueNow = paymentType === 'full' ? totalPrice : Math.ceil(totalPrice * 0.5);

  const onSubmit = async (data: BookingFormData) => {
    if (step < STEPS.length - 2) { setStep(step + 1); return; }
    setSubmitting(true);
    // TODO: call server action to create booking + upload screenshot
    await new Promise((r) => setTimeout(r, 2000)); // simulate
    toast.success('Booking submitted! We will verify your payment within 2 hours.');
    router.push('/booking/confirmation/TWM-TEST-001');
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20 pb-16">
      <div className="container-custom max-w-4xl">
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Complete Your Booking</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">You&apos;re booking: <strong className="text-blue-600">{trip.title}</strong></p>

        {/* Step Progress */}
        <div className="flex items-center mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center flex-1 last:flex-none">
              <div className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors shrink-0',
                i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              )}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={cn('text-xs font-semibold ml-2 hidden sm:block', i <= step ? 'text-gray-900 dark:text-white' : 'text-gray-400')}>{label}</span>
              {i < STEPS.length - 1 && <div className={cn('flex-1 h-0.5 mx-3', i < step ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-gray-700')} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              <AnimatePresence mode="wait">
                {/* Step 0: Traveler Details */}
                {step === 0 && (
                  <motion.div key="travelers" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                    {fields.map((field, i) => (
                      <div key={field.id} className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-600" /> Traveler {i + 1}
                        </h3>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                            <input {...register(`travelers.${i}.name`)} placeholder="As per CNIC" className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
                            {errors.travelers?.[i]?.name && <p className="text-red-500 text-xs mt-1">{errors.travelers[i]?.name?.message}</p>}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">CNIC Number</label>
                            <input {...register(`travelers.${i}.cnic`)} placeholder="13 digits" maxLength={13} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
                            {errors.travelers?.[i]?.cnic && <p className="text-red-500 text-xs mt-1">{errors.travelers[i]?.cnic?.message}</p>}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                            <input {...register(`travelers.${i}.phone`)} placeholder="+92 3XX XXXXXXX" className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
                            {errors.travelers?.[i]?.phone && <p className="text-red-500 text-xs mt-1">{errors.travelers[i]?.phone?.message}</p>}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Emergency Contact</label>
                            <input {...register(`travelers.${i}.emergency_contact`)} placeholder="+92 3XX XXXXXXX" className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
                            {errors.travelers?.[i]?.emergency_contact && <p className="text-red-500 text-xs mt-1">{errors.travelers[i]?.emergency_contact?.message}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Special Requests (Optional)</label>
                      <textarea {...register('special_requests')} placeholder="Dietary needs, accessibility requirements, etc." rows={3} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none" />
                    </div>
                  </motion.div>
                )}

                {/* Step 1: Review */}
                {step === 1 && (
                  <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-4">Payment Type</h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {[
                          { value: 'advance', label: '50% Advance', desc: `Pay ${formatCurrency(dueNow)} now. Remaining due 1 week before departure.`, highlight: true },
                          { value: 'full', label: 'Full Payment', desc: `Pay ${formatCurrency(totalPrice)} in full and get priority boarding.`, highlight: false },
                        ].map((opt) => (
                          <label key={opt.value} className={cn(
                            'relative flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all',
                            paymentType === opt.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                          )}>
                            <input {...register('payment_type')} type="radio" value={opt.value} className="sr-only" />
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-sm text-gray-900 dark:text-white">{opt.label}</span>
                              {opt.highlight && <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-semibold">Recommended</span>}
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                            {paymentType === opt.value && <CheckCircle className="absolute top-3 right-3 w-4 h-4 text-blue-600" />}
                          </label>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Payment */}
                {step === 2 && (
                  <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-blue-600" /> Select Payment Method
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-4 mb-5">
                        {(['easypaisa', 'jazzcash'] as const).map((method) => (
                          <label key={method} className={cn(
                            'flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all',
                            paymentMethod === method ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'
                          )}>
                            <input {...register('payment_method')} type="radio" value={method} className="sr-only" />
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100 dark:bg-gray-800 font-black text-xs" style={{ color: method === 'easypaisa' ? '#5cb85c' : '#ff0066' }}>
                              {method === 'easypaisa' ? 'EP' : 'JC'}
                            </div>
                            <span className="font-semibold text-sm text-gray-900 dark:text-white capitalize">{method}</span>
                            {paymentMethod === method && <Check className="w-4 h-4 text-blue-600 ml-auto" />}
                          </label>
                        ))}
                      </div>

                      {/* Account Info */}
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 mb-5 border border-blue-200 dark:border-blue-800">
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wider mb-2">Send Payment To</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">{PAYMENT_ACCOUNTS[paymentMethod].number}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{PAYMENT_ACCOUNTS[paymentMethod].name}</p>
                        <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700 flex justify-between">
                          <span className="text-xs text-blue-600 dark:text-blue-300">Amount to send:</span>
                          <span className="text-sm font-black text-blue-700 dark:text-blue-300">{formatCurrency(dueNow)}</span>
                        </div>
                      </div>

                      {/* Screenshot Upload */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Upload Payment Screenshot *</label>
                        <label className="relative flex flex-col items-center justify-center h-40 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl cursor-pointer hover:border-blue-500 transition-colors bg-gray-50 dark:bg-gray-800">
                          {screenshotPreview ? (
                            <div className="relative w-full h-full">
                              <Image src={screenshotPreview} alt="Screenshot" fill className="object-contain rounded-2xl p-1" />
                              <button type="button" onClick={(e) => { e.preventDefault(); setScreenshotPreview(null); }} className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600">
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-center">
                              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-sm text-gray-500">Click to upload screenshot</p>
                              <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) setScreenshotPreview(URL.createObjectURL(file));
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-6">
                {step > 0 ? (
                  <button type="button" onClick={() => setStep(step - 1)} className="flex items-center gap-2 px-5 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                ) : <div />}
                <button type="submit" disabled={submitting} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-70 shadow-lg shadow-blue-500/25">
                  {submitting ? 'Submitting...' : step === STEPS.length - 2 ? 'Submit Booking' : 'Continue'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 sticky top-24">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Order Summary</h3>
              <div className="relative rounded-xl overflow-hidden h-32 mb-4">
                <Image src={trip.cover_image} alt={trip.title} fill className="object-cover" sizes="300px" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{trip.title}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{trip.duration_days} days · {initialSeats} seat{initialSeats > 1 ? 's' : ''}</p>
              <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalPrice)}</span>
                </div>
                {paymentType === 'advance' && (
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Remaining later</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalPrice - dueNow)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gray-100 dark:border-gray-800 pt-2">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Due Now</span>
                  <span className="text-base font-black text-blue-600">{formatCurrency(dueNow)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

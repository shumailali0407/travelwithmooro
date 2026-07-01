import Link from 'next/link';
import { CheckCircle, Download, MessageCircle, ArrowRight } from 'lucide-react';

export default async function BookingConfirmationPage({ params }: { params: Promise<{ bookingRef: string }> }) {
  const { bookingRef } = await params;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 pt-20">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-2xl text-center">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Booking Submitted!</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Your booking reference is:
          </p>
          <div className="text-xl font-black text-blue-600 bg-blue-50 dark:bg-blue-900/20 rounded-2xl py-3 px-6 mb-6 border border-blue-200 dark:border-blue-800">
            {bookingRef}
          </div>
          <div className="text-left bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-6 space-y-2.5">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-3">What Happens Next?</h3>
            {[
              'Our team will verify your payment screenshot within 2 hours.',
              'You\'ll receive a confirmation SMS and email.',
              'Your seat is reserved for 24 hours pending verification.',
              'You can track booking status in your dashboard.',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-gray-300">
                <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold shrink-0 text-[10px]">{i + 1}</div>
                {step}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/dashboard/bookings" className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-sm hover:opacity-90 transition-opacity">
              My Bookings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace('+', '')}?text=Hi, my booking ref is ${bookingRef}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-green-500" /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

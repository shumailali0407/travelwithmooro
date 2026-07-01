'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle, XCircle } from 'lucide-react';
import { verifyPayment } from '@/app/actions/bookings';

export function BookingActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (status !== 'pending') return null;

  const handle = async (action: 'approve' | 'reject') => {
    setLoading(true);
    const result = await verifyPayment(bookingId, action);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(action === 'approve' ? 'Booking confirmed!' : 'Booking rejected');
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={() => handle('approve')}
        disabled={loading}
        title="Confirm booking"
        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors disabled:opacity-40"
      >
        <CheckCircle className="w-4 h-4" />
      </button>
      <button
        onClick={() => handle('reject')}
        disabled={loading}
        title="Reject booking"
        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-40"
      >
        <XCircle className="w-4 h-4" />
      </button>
    </div>
  );
}

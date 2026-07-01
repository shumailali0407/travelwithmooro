'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { deleteTrip } from '@/app/actions/trips';

export function TripDeleteButton({ tripId }: { tripId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm('Delete this trip? This cannot be undone.')) return;
    setLoading(true);
    const result = await deleteTrip(tripId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Trip deleted');
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-40"
      title="Delete"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

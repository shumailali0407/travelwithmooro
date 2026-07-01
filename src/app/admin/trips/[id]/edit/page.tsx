import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getTripById } from '@/app/actions/trips';
import { TripForm } from '../../_components/TripForm';
import type { Trip } from '@/types';

export default async function EditTripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: trip, error } = await getTripById(id);

  if (error || !trip) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/trips"
            className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Trip Not Found</h1>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center">
          <p className="text-gray-500">{error ?? 'This trip could not be found.'}</p>
        </div>
      </div>
    );
  }

  return <TripForm mode="edit" tripId={id} trip={trip as unknown as Trip} />;
}

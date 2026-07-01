import Link from 'next/link';
import { Plus, Pencil, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';
import { TripDeleteButton } from './_components/TripDeleteButton';

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', status === 'published' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : status === 'draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600')}>
      {status}
    </span>
  );
}

export default async function AdminTripsPage() {
  const supabase = await createClient();
  const { data: trips } = await supabase
    .from('trips')
    .select('id, title, slug, price, duration_days, seats_total, seats_available, status, is_featured, is_trending, destinations(name)')
    .order('created_at', { ascending: false });

  const rows = trips ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Trip Management</h1>
          <p className="text-sm text-gray-500 mt-1">{rows.length} trip{rows.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link href="/admin/trips/new" className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Trip
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">Trip</th>
                <th className="text-left px-4 py-3">Destination</th>
                <th className="text-right px-4 py-3">Price</th>
                <th className="text-center px-4 py-3">Days</th>
                <th className="text-center px-4 py-3">Seats</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Flags</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400 text-sm">No trips yet. Click Add Trip to create your first one.</td></tr>
              )}
              {rows.map((trip) => (
                <tr key={trip.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[200px] truncate">{trip.title}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{(trip.destinations as any)?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900 dark:text-white text-xs">PKR {trip.price.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center text-xs text-gray-500">{trip.duration_days}d</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn('font-semibold text-xs', trip.seats_available <= 5 ? 'text-red-500' : trip.seats_available <= 10 ? 'text-yellow-600' : 'text-emerald-600')}>
                      {trip.seats_available}/{trip.seats_total}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={trip.status} /></td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {trip.is_featured && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded text-[10px] font-bold">⭐</span>}
                      {trip.is_trending && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 rounded text-[10px] font-bold">🔥</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/trips/${trip.slug}`} target="_blank" className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="View"><Eye className="w-4 h-4" /></Link>
                      <Link href={`/admin/trips/${trip.id}/edit`} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors" title="Edit"><Pencil className="w-4 h-4" /></Link>
                      <TripDeleteButton tripId={trip.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Calendar, ArrowRight, Clock, MapPin, CheckCircle, XCircle, AlertCircle, Ban } from 'lucide-react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';

// Status badge helper
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { icon: React.ElementType; className: string; label: string }> = {
    pending:   { icon: AlertCircle,  className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', label: 'Pending' },
    confirmed: { icon: CheckCircle,  className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Confirmed' },
    cancelled: { icon: Ban,          className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Cancelled' },
    completed: { icon: CheckCircle,  className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: 'Completed' },
  };
  const s = map[status] ?? map.pending;
  const Icon = s.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold', s.className)}>
      <Icon className="w-3 h-3" /> {s.label}
    </span>
  );
}

export default async function DashboardBookingsPage() {
  // const supabase = await createClient();
  // const { data: { user } } = await supabase.auth.getUser();
  // const { data: bookings } = await supabase
  //   .from('bookings')
  //   .select(`*, trip:trips(title, slug, cover_image, departure_date, duration_days, destination:destinations(name))`)
  //   .eq('user_id', user!.id)
  //   .order('created_at', { ascending: false });

  const bookings: {
    id: string;
    booking_ref: string;
    status: string;
    seats_booked: number;
    total_price: number;
    advance_paid: number;
    created_at: string;
    trip: { title: string; slug: string; cover_image: string; departure_date: string; duration_days: number; destination: { name: string } };
  }[] = []; // empty until Supabase connected

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">My Bookings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">All your trip bookings in one place.</p>
        </div>
        <Link href="/trips" className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity">
          <ArrowRight className="w-4 h-4" /> New Booking
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Bookings Yet</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">You haven&apos;t booked any trips yet. Explore our tours and start your adventure!</p>
          <Link href="/trips" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold hover:opacity-90 transition-opacity">
            Explore Tours <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex flex-col sm:flex-row gap-4">
              <div className="relative w-full sm:w-32 h-32 rounded-xl overflow-hidden shrink-0">
                <img src={booking.trip.cover_image} alt={booking.trip.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{booking.trip.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{booking.trip.destination.name}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(booking.trip.departure_date)}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{booking.trip.duration_days}d</span>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                  <div>
                    <span className="text-gray-400 text-xs">Booking Ref</span>
                    <div className="font-bold text-blue-600 text-xs">{booking.booking_ref}</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs">Seats</span>
                    <div className="font-bold text-gray-900 dark:text-white text-xs">{booking.seats_booked}</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs">Total</span>
                    <div className="font-bold text-gray-900 dark:text-white text-xs">{formatCurrency(booking.total_price)}</div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs">Paid</span>
                    <div className="font-bold text-emerald-600 text-xs">{formatCurrency(booking.advance_paid)}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

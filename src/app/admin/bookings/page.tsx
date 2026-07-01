import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { BookingActions } from './_components/BookingActions';

type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'partial_paid' | 'fully_paid';

const statusMap: Record<BookingStatus, { label: string; className: string; icon: React.ElementType }> = {
  pending:      { label: 'Pending',      className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',   icon: AlertCircle },
  confirmed:    { label: 'Confirmed',    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', icon: CheckCircle },
  cancelled:    { label: 'Cancelled',    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',               icon: XCircle },
  partial_paid: { label: 'Partial Paid', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',           icon: CheckCircle },
  fully_paid:   { label: 'Fully Paid',   className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',       icon: CheckCircle },
};

function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status as BookingStatus] ?? { label: status, className: 'bg-gray-100 text-gray-600', icon: AlertCircle };
  const Icon = s.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold', s.className)}>
      <Icon className="w-3 h-3" /> {s.label}
    </span>
  );
}

export default async function AdminBookingsPage() {
  const supabase = await createClient();
  const { data: bookings } = await supabase
    .from('bookings')
    .select('id, booking_ref, status, seats, total_amount, paid_amount, payment_type, created_at, profiles(full_name, email), trips(title, departure_date)')
    .order('created_at', { ascending: false });

  const rows = bookings ?? [];
  const pending = rows.filter(b => b.status === 'pending').length;
  const confirmed = rows.filter(b => b.status === 'confirmed').length;
  const totalRevenue = rows.reduce((sum, b) => sum + (b.paid_amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Bookings & Payments</h1>
        <p className="text-sm text-gray-500 mt-1">Review and verify booking payments.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: rows.length, color: 'text-blue-600' },
          { label: 'Pending Verification', value: pending, color: 'text-yellow-600' },
          { label: 'Confirmed', value: confirmed, color: 'text-emerald-600' },
          { label: 'Revenue Collected', value: formatCurrency(totalRevenue), color: 'text-purple-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
            <div className={cn('text-2xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">Ref</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Trip</th>
                <th className="text-left px-4 py-3">Departure</th>
                <th className="text-center px-4 py-3">Seats</th>
                <th className="text-right px-4 py-3">Paid</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400 text-sm">No bookings yet.</td></tr>
              )}
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-blue-600">{b.booking_ref}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-900 dark:text-white text-xs">{(b.profiles as any)?.full_name ?? '—'}</div>
                    <div className="text-gray-400 text-xs">{(b.profiles as any)?.email ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 max-w-[150px] truncate text-gray-700 dark:text-gray-300 text-xs">{(b.trips as any)?.title ?? '—'}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{(b.trips as any)?.departure_date ? formatDate((b.trips as any).departure_date) : '—'}</td>
                  <td className="px-4 py-3 text-center text-xs font-bold text-gray-700 dark:text-gray-300">{b.seats}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="font-bold text-gray-900 dark:text-white text-xs">{formatCurrency(b.paid_amount)}</div>
                    <div className="text-gray-400 text-xs">of {formatCurrency(b.total_amount)}</div>
                  </td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-center">
                    <BookingActions bookingId={b.id} status={b.status} />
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

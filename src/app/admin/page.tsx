import { createClient } from '@/lib/supabase/server';
import { Users, PackageSearch, Calendar, DollarSign, TrendingUp, Clock } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: userCount },
    { count: tripCount },
    { count: bookingCount },
    { count: pendingCount },
    { data: revenueData },
    { data: recentBookings },
    { data: pendingBookings },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('trips').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('bookings').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('bookings').select('paid_amount'),
    supabase.from('bookings').select('id, booking_ref, status, total_amount, paid_amount, created_at, profiles(full_name, email), trips(title)').order('created_at', { ascending: false }).limit(5),
    supabase.from('bookings').select('id, booking_ref, total_amount, paid_amount, profiles(full_name, email), trips(title)').eq('status', 'pending').order('created_at', { ascending: false }).limit(5),
  ]);

  const totalRevenue = (revenueData ?? []).reduce((sum, b) => sum + (b.paid_amount ?? 0), 0);

  // This month revenue
  const startOfMonth = new Date(); startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0);
  const { data: monthData } = await supabase.from('bookings').select('paid_amount').gte('created_at', startOfMonth.toISOString());
  const monthRevenue = (monthData ?? []).reduce((sum, b) => sum + (b.paid_amount ?? 0), 0);

  const stats = [
    { label: 'Total Users', value: String(userCount ?? 0), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Published Trips', value: String(tripCount ?? 0), icon: PackageSearch, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Total Bookings', value: String(bookingCount ?? 0), icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Pending Payments', value: String(pendingCount ?? 0), icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { label: 'This Month', value: formatCurrency(monthRevenue), icon: TrendingUp, color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-900/20' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
    partial_paid: 'bg-blue-100 text-blue-700',
    fully_paid: 'bg-green-100 text-green-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of Travel With Mooro operations.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
            </div>
            <div className="text-2xl font-black text-gray-900 dark:text-white">{value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h2>
          {(recentBookings ?? []).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {(recentBookings ?? []).map((b: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
                <div key={b.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{b.profiles?.full_name ?? b.profiles?.email ?? '—'}</p>
                    <p className="text-xs text-gray-400 truncate max-w-[180px]">{b.trips?.title ?? '—'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-900 dark:text-white">{formatCurrency(b.paid_amount)}</span>
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold', statusColors[b.status] ?? 'bg-gray-100 text-gray-600')}>{b.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Payments */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Pending Payments</h2>
          {(pendingBookings ?? []).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No pending payments.</p>
          ) : (
            <div className="space-y-3">
              {(pendingBookings ?? []).map((b: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
                <div key={b.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{b.profiles?.full_name ?? b.profiles?.email ?? '—'}</p>
                    <p className="text-xs text-gray-400 truncate max-w-[180px]">{b.trips?.title ?? '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-900 dark:text-white">{formatCurrency(b.paid_amount)}</p>
                    <p className="text-[10px] text-gray-400">of {formatCurrency(b.total_amount)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

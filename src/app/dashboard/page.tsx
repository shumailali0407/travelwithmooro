import { createClient } from '@/lib/supabase/server';
import { formatDate, formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { Calendar, CreditCard, Star, ArrowRight, MapPin, Clock } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch stats (will work once Supabase is connected)
  // const { data: bookings } = await supabase.from('bookings').select('*, trip:trips(title, cover_image, departure_date)').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const statsCards = [
    { label: 'Total Trips', value: '0', icon: MapPin, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Upcoming', value: '0', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Total Spent', value: formatCurrency(0), icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'Reviews', value: '0', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">
          {greeting()}, {user?.user_metadata?.full_name?.split(' ')[0] || 'Traveler'} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Welcome to your travel dashboard.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-100 dark:border-gray-800">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div className="text-xl font-black text-gray-900 dark:text-white">{value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900 dark:text-white">Recent Bookings</h2>
          <Link href="/dashboard/bookings" className="text-xs text-blue-600 font-semibold flex items-center gap-1 hover:underline">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="text-center py-12 text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No bookings yet.</p>
          <Link href="/trips" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-xs font-bold hover:opacity-90 transition-opacity">
            Explore Trips <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Explore CTA */}
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-emerald-900 rounded-2xl p-6 text-white">
        <h3 className="font-bold text-lg mb-1">Ready for your next adventure?</h3>
        <p className="text-blue-200 text-sm mb-4">Browse our latest tours and secure your spot before seats fill up.</p>
        <Link href="/trips" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 rounded-xl text-sm font-bold hover:bg-blue-50 transition-colors">
          Browse All Tours <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

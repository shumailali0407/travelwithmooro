import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, BookOpen, User, Bell, LogOut, Mountain } from 'lucide-react';

const navLinks = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/bookings', label: 'My Bookings', icon: BookOpen },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login?next=/dashboard');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
              <div className="flex items-center gap-3 p-3 mb-4 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-600 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-sm">
                  {user.email?.[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold truncate max-w-[140px]">{user.user_metadata?.full_name || 'Traveler'}</div>
                  <div className="text-xs text-white/70 truncate max-w-[140px]">{user.email}</div>
                </div>
              </div>
              <nav className="space-y-1">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <Icon className="w-4 h-4" /> {label}
                  </Link>
                ))}
              </nav>
              <div className="border-t border-gray-100 dark:border-gray-800 mt-4 pt-4 space-y-1">
                <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <Mountain className="w-4 h-4" /> Back to Site
                </Link>
                <form action="/auth/signout" method="post">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </form>
              </div>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}

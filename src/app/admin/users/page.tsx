import { cn } from '@/lib/utils';
import { Shield, Ban } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { UserActions } from './_components/UserActions';

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: { user: me } } = await supabase.auth.getUser();

  // Fetch all profiles with their booking count
  const { data: users } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, is_blocked, created_at')
    .order('created_at', { ascending: false });

  // Fetch booking counts per user
  const { data: bookingCounts } = await supabase
    .from('bookings')
    .select('user_id');

  const countMap: Record<string, number> = {};
  (bookingCounts ?? []).forEach(b => {
    countMap[b.user_id] = (countMap[b.user_id] ?? 0) + 1;
  });

  const rows = users ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">User Management</h1>
        <p className="text-sm text-gray-500 mt-1">{rows.length} registered user{rows.length !== 1 ? 's' : ''}.</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">User</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-center px-4 py-3">Role</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Bookings</th>
                <th className="text-left px-4 py-3">Joined</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No users found.</td></tr>
              )}
              {rows.map((user) => (
                <tr key={user.id} className={cn('hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors', user.is_blocked && 'opacity-50')}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {(user.full_name ?? user.email ?? '?').charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-gray-900 dark:text-white text-xs">{user.full_name ?? '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{user.email}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold', user.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300')}>
                      {user.role === 'admin' && <Shield className="w-3 h-3" />}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {user.is_blocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                        <Ban className="w-3 h-3" /> Blocked
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Active</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-bold text-gray-900 dark:text-white text-xs">{countMap[user.id] ?? 0}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-center">
                    <UserActions
                      userId={user.id}
                      currentRole={user.role as 'user' | 'admin'}
                      isBlocked={user.is_blocked}
                      isSelf={user.id === me?.id}
                    />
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

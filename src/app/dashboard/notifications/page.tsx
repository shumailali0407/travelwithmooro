import { Bell, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const notifications = [
  { id: '1', type: 'success', title: 'Booking Confirmed!', message: 'Your booking for Hunza Valley Jewels has been confirmed. Departure: June 15, 2025.', time: '2 hours ago', read: false },
  { id: '2', type: 'info', title: 'Payment Reminder', message: 'Remaining balance of PKR 38,000 is due 1 week before departure on June 8, 2025.', time: '1 day ago', read: false },
  { id: '3', type: 'info', title: 'Welcome to Travel With Mooro!', message: 'Explore our amazing tours to Northern Pakistan. Book your first adventure today!', time: '3 days ago', read: true },
];

const iconMap = {
  success: { Icon: CheckCircle, className: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
  info: { Icon: Info, className: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
  warning: { Icon: AlertTriangle, className: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' },
};

export default function NotificationsPage() {
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        {unread > 0 && (
          <button className="text-xs text-blue-600 hover:text-blue-700 font-semibold">Mark all as read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <Bell className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400 dark:text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const { Icon, className } = iconMap[n.type as keyof typeof iconMap] || iconMap.info;
            return (
              <div key={n.id} className={cn('bg-white dark:bg-gray-900 rounded-2xl border p-4 flex gap-4 transition-all', n.read ? 'border-gray-100 dark:border-gray-800' : 'border-blue-200 dark:border-blue-900/50')}>
                <div className={cn('p-2.5 rounded-xl shrink-0', className)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className={cn('text-sm font-bold', n.read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white')}>{n.title}</div>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1" />}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                  <div className="text-xs text-gray-400 mt-1.5">{n.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

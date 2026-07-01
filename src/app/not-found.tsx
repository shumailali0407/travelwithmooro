import Link from 'next/link';
import { Mountain } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="text-center">
        <div className="text-8xl font-black text-gray-200 dark:text-gray-800 mb-4 select-none">404</div>
        <Mountain className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Page Not Found</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-xs mx-auto">
          This trail doesn&apos;t exist. Let&apos;s get you back on track.
        </p>
        <Link href="/" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/25">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

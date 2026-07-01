import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-xl text-center">
        <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail className="w-10 h-10 text-blue-600" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Check Your Email</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          We&apos;ve sent a verification link to your email address. Click the link to activate your account.
        </p>
        <p className="text-xs text-gray-400 mb-6">Didn&apos;t receive it? Check your spam folder or contact us via WhatsApp.</p>
        <Link href="/auth/login" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-sm hover:opacity-90 transition-opacity">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

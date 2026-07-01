import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'PKR') {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(new Date(date));
}

export function formatShortDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function generateBookingRef() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ref = 'TWM-';
  for (let i = 0; i < 8; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export function calculatePaymentDueDate(departureDate: string | Date): Date {
  const departure = new Date(departureDate);
  departure.setDate(departure.getDate() - 7);
  return departure;
}

export function getDifficultyColor(difficulty: string) {
  const map: Record<string, string> = {
    easy: 'text-emerald-500 bg-emerald-50',
    moderate: 'text-blue-500 bg-blue-50',
    challenging: 'text-orange-500 bg-orange-50',
    extreme: 'text-red-500 bg-red-50',
  };
  return map[difficulty] || 'text-gray-500 bg-gray-50';
}

export function getDifficultyLabel(difficulty: string) {
  const map: Record<string, string> = {
    easy: 'Easy',
    moderate: 'Moderate',
    challenging: 'Challenging',
    extreme: 'Extreme',
  };
  return map[difficulty] || difficulty;
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    pending: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    confirmed: 'text-blue-600 bg-blue-50 border-blue-200',
    partial_paid: 'text-purple-600 bg-purple-50 border-purple-200',
    fully_paid: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    cancelled: 'text-red-600 bg-red-50 border-red-200',
  };
  return map[status] || 'text-gray-600 bg-gray-50 border-gray-200';
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '…';
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function calculateDiscount(price: number, discountedPrice: number) {
  return Math.round(((price - discountedPrice) / price) * 100);
}

export function getSeatsBadgeColor(available: number, total: number) {
  const ratio = available / total;
  if (ratio > 0.5) return 'text-emerald-600 bg-emerald-50';
  if (ratio > 0.2) return 'text-orange-600 bg-orange-50';
  return 'text-red-600 bg-red-50';
}

export function getImageUrl(
  path: string | null | undefined,
  fallback = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
) {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${path}`;
}

export function estimateReadingTime(content: string): number {
  const words = content.split(/\s+/).length;
  return Math.ceil(words / 200);
}

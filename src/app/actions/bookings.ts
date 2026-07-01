'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createBooking(formData: {
  trip_id: string;
  departure_date: string;
  seats: number;
  travelers: Array<{ full_name: string; cnic: string; phone: string; emergency_contact: string }>;
  payment_type: 'advance' | 'full';
  total_price: number;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const booking_ref = `TWM-${Date.now()}`;
  const advance_amount = formData.payment_type === 'advance' ? formData.total_price * 0.5 : formData.total_price;

  const { data, error } = await supabase.from('bookings').insert({
    user_id: user.id,
    trip_id: formData.trip_id,
    booking_ref,
    status: 'pending',
    departure_date: formData.departure_date,
    seats: formData.seats,
    total_price: formData.total_price,
    advance_paid: advance_amount,
    travelers: formData.travelers,
  }).select().single();

  if (error) return { error: error.message };
  revalidatePath('/dashboard/bookings');
  return { data, booking_ref };
}

export async function cancelBooking(bookingId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase.from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', bookingId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  revalidatePath('/dashboard/bookings');
  return { success: true };
}

export async function verifyPayment(bookingId: string, action: 'approve' | 'reject') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: 'Unauthorized' };

  const newStatus = action === 'approve' ? 'confirmed' : 'cancelled';
  const { error } = await supabase.from('bookings')
    .update({ status: newStatus })
    .eq('id', bookingId);

  if (error) return { error: error.message };
  revalidatePath('/admin/bookings');
  revalidatePath('/dashboard/bookings');
  return { success: true };
}

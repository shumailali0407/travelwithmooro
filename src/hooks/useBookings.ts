'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Booking {
  id: string;
  booking_ref: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  departure_date: string;
  seats: number;
  total_price: number;
  advance_paid: number;
  created_at: string;
  trips?: { title: string; cover_image: string | null; slug: string };
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    const fetchBookings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data, error } = await supabase
        .from('bookings')
        .select('*, trips(title, cover_image, slug)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) setError(error.message);
      else setBookings(data || []);
      setLoading(false);
    };

    fetchBookings();
  }, []);

  return { bookings, loading, error };
}

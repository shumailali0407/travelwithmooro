'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Trip {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string | null;
  price: number;
  duration_days: number;
  difficulty: string;
  max_seats: number;
  available_seats: number;
  is_featured: boolean;
  is_trending: boolean;
  destinations?: { name: string };
}

interface UseTripsOptions {
  featured?: boolean;
  trending?: boolean;
  limit?: number;
  difficulty?: string;
}

export function useTrips(options: UseTripsOptions = {}) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    let query = supabase
      .from('trips')
      .select('*, destinations(name)')
      .eq('status', 'published');

    if (options.featured) query = query.eq('is_featured', true);
    if (options.trending) query = query.eq('is_trending', true);
    if (options.difficulty) query = query.eq('difficulty', options.difficulty);
    if (options.limit) query = query.limit(options.limit);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) setError(error.message);
    else setTrips(data || []);
    setLoading(false);
  }, [options.featured, options.trending, options.limit, options.difficulty]);

  useEffect(() => { fetchTrips(); }, [fetchTrips]);

  return { trips, loading, error, refetch: fetchTrips };
}

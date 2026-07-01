'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export type TripInput = {
  title: string;
  short_description: string;
  full_description: string;
  destination_id: string;
  price: number;
  discounted_price?: number;
  duration_days: number;
  seats_total: number;
  departure_date: string;
  return_date: string;
  payment_deadline?: string;
  difficulty: string;
  status: string;
  is_featured: boolean;
  is_trending: boolean;
  weather_info?: string;
  trip_type?: string;
  cover_image?: string;
  map_embed_url?: string;
  map_lat?: number;
  map_lng?: number;
  inclusions: string[];
  exclusions: string[];
  packing_checklist: string[];
  images: string[];
  itinerary: Array<{ day: number; title: string; description: string; accommodation?: string }>;
  faqs: Array<{ question: string; answer: string }>;
};

export async function createTrip(data: TripInput) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user?.id ?? '')
    .single();
  if (profile?.role !== 'admin') return { error: 'Unauthorized' };

  const slug = data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  const { data: trip, error } = await supabase
    .from('trips')
    .insert({
      title: data.title,
      slug,
      short_description: data.short_description,
      full_description: data.full_description,
      destination_id: data.destination_id,
      price: data.price,
      discounted_price: data.discounted_price ?? null,
      duration_days: data.duration_days,
      seats_total: data.seats_total,
      seats_available: data.seats_total,
      departure_date: data.departure_date || null,
      return_date: data.return_date || null,
      payment_deadline: data.payment_deadline || null,
      difficulty: data.difficulty,
      status: data.status,
      is_featured: data.is_featured,
      is_trending: data.is_trending,
      weather_info: data.weather_info || null,
      trip_type: data.trip_type || null,
      cover_image: data.cover_image || null,
      map_embed_url: data.map_embed_url || null,
      map_lat: data.map_lat != null ? data.map_lat : null,
      map_lng: data.map_lng != null ? data.map_lng : null,
      inclusions: data.inclusions,
      exclusions: data.exclusions,
      packing_checklist: data.packing_checklist,
      images: data.images,
      itinerary: data.itinerary,
      faqs: data.faqs,
      created_by: user?.id,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/trips');
  revalidatePath('/admin/trips');
  return { data: trip };
}

export async function updateTrip(id: string, data: TripInput) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user?.id ?? '')
    .single();
  if (profile?.role !== 'admin') return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('trips')
    .update({
      title: data.title,
      slug: data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      short_description: data.short_description,
      full_description: data.full_description,
      destination_id: data.destination_id,
      price: data.price,
      discounted_price: data.discounted_price ?? null,
      duration_days: data.duration_days,
      seats_total: data.seats_total,
      departure_date: data.departure_date || null,
      return_date: data.return_date || null,
      payment_deadline: data.payment_deadline || null,
      difficulty: data.difficulty,
      status: data.status,
      is_featured: data.is_featured,
      is_trending: data.is_trending,
      weather_info: data.weather_info || null,
      trip_type: data.trip_type || null,
      cover_image: data.cover_image || null,
      map_embed_url: data.map_embed_url || null,
      map_lat: data.map_lat != null ? data.map_lat : null,
      map_lng: data.map_lng != null ? data.map_lng : null,
      inclusions: data.inclusions,
      exclusions: data.exclusions,
      packing_checklist: data.packing_checklist,
      images: data.images,
      itinerary: data.itinerary,
      faqs: data.faqs,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/trips');
  revalidatePath('/admin/trips');
  revalidatePath(`/admin/trips/${id}/edit`);
  return { success: true };
}

export async function deleteTrip(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user?.id ?? '')
    .single();
  if (profile?.role !== 'admin') return { error: 'Unauthorized' };

  const { error } = await supabase.from('trips').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/trips');
  revalidatePath('/admin/trips');
  return { success: true };
}

export async function getTripById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('trips').select('*').eq('id', id).single();
  if (error) return { error: error.message, data: null };
  return { data };
}

export async function getDestinations() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('destinations').select('id, name').order('name');
  if (error) return { error: error.message, data: [] as { id: string; name: string }[] };
  return { data: data ?? [] };
}

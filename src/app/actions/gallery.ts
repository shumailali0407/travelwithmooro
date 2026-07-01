'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function saveGalleryPhoto(photo: { url: string; caption: string; public_id: string }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') return { error: 'Forbidden' };

  const { data, error } = await supabase.from('galleries').insert({
    title: photo.caption || 'Gallery Photo',
    cover_image: photo.url,
    images: [{ url: photo.url, caption: photo.caption, public_id: photo.public_id }],
  }).select('id').single();

  if (error) return { error: error.message };
  revalidatePath('/admin/gallery');
  revalidatePath('/gallery');
  return { data };
}

export async function deleteGalleryItem(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') return { error: 'Forbidden' };

  const { error } = await supabase.from('galleries').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/gallery');
  revalidatePath('/gallery');
  return { success: true };
}

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface BlogFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category_id: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
  seo_title: string;
  seo_description: string;
  reading_time: number;
}

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function createBlog(data: BlogFormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: 'Forbidden' };

  const reading_time = data.reading_time || estimateReadTime(data.content);
  const published_at = data.status === 'published' ? new Date().toISOString() : null;

  const { data: blog, error } = await supabase
    .from('blogs')
    .insert({
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: data.content,
      cover_image: data.cover_image || null,
      category_id: data.category_id || null,
      tags: data.tags.filter(Boolean),
      status: data.status,
      is_featured: data.is_featured,
      seo_title: data.seo_title || data.title,
      seo_description: data.seo_description || data.excerpt,
      reading_time,
      author_id: user.id,
      published_at,
    })
    .select('id, slug')
    .single();

  if (error) return { error: error.message };

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  return { data: blog };
}

export async function updateBlog(id: string, data: Partial<BlogFormData>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: 'Forbidden' };

  const updates: Record<string, unknown> = { ...data };
  if (data.content) updates.reading_time = estimateReadTime(data.content);
  if (data.status === 'published') updates.published_at = new Date().toISOString();
  if (data.tags) updates.tags = data.tags.filter(Boolean);

  const { error } = await supabase.from('blogs').update(updates).eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  revalidatePath(`/blog/${data.slug}`);
  return { success: true };
}

export async function deleteBlog(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: 'Forbidden' };

  const { error } = await supabase.from('blogs').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  return { success: true };
}

export async function getBlogCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from('blog_categories').select('id, name, slug').order('name');
  return data ?? [];
}

export async function getBlogById(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from('blogs').select('*').eq('id', id).single();
  return data;
}

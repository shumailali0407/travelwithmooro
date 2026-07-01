'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function subscribeNewsletter(email: string) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('newsletter_subscriptions').insert({ email });

  if (error) {
    if (error.code === '23505') return { error: 'This email is already subscribed.' };
    return { error: 'Failed to subscribe. Please try again.' };
  }

  revalidatePath('/');
  return { success: true };
}

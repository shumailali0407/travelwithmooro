import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function getCloudinaryAuth() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
  return { cloudName, auth };
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return profile?.role === 'admin';
}

// GET: list all images in travelwithmooro/gallery folder
// Pass ?tag=website-gallery to filter by tag
export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const creds = getCloudinaryAuth();
  if (!creds) {
    return NextResponse.json({ error: 'Cloudinary credentials not configured' }, { status: 500 });
  }
  const { cloudName, auth } = creds;

  const tag = request.nextUrl.searchParams.get('tag');
  const url = tag
    ? `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/tags/${encodeURIComponent(tag)}?max_results=500`
    : `https://api.cloudinary.com/v1_1/${cloudName}/resources/image?type=upload&prefix=travelwithmooro%2Fgallery&max_results=500&tags=true`;

  const res = await fetch(url, {
    headers: { Authorization: `Basic ${auth}` },
    cache: 'no-store',
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json({ error: data?.error?.message ?? 'Failed to list images' }, { status: res.status });
  }

  return NextResponse.json({ resources: data.resources ?? [] });
}

// DELETE: permanently delete image(s) from Cloudinary
// Body: { public_ids: string[] }
export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const creds = getCloudinaryAuth();
  if (!creds) {
    return NextResponse.json({ error: 'Cloudinary credentials not configured' }, { status: 500 });
  }
  const { cloudName, auth } = creds;

  const { public_ids } = await request.json() as { public_ids: string[] };
  if (!Array.isArray(public_ids) || public_ids.length === 0) {
    return NextResponse.json({ error: 'public_ids array required' }, { status: 400 });
  }

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload`,
    {
      method: 'DELETE',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ public_ids }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json({ error: data?.error?.message ?? 'Delete failed' }, { status: res.status });
  }

  return NextResponse.json({ deleted: data.deleted });
}

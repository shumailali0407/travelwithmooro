import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return profile?.role === 'admin';
}

// POST: add or remove a tag on Cloudinary images using the Admin API (Basic Auth)
// Body: { tag: string, public_ids: string[], command: 'add' | 'remove' }
export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Cloudinary credentials not configured' }, { status: 500 });
  }

  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
  const headers: HeadersInit = { Authorization: `Basic ${auth}` };
  const base = `https://api.cloudinary.com/v1_1/${cloudName}`;

  const { tag, public_ids, command } = await request.json() as {
    tag: string;
    public_ids: string[];
    command: 'add' | 'remove';
  };

  if (!tag || !Array.isArray(public_ids) || public_ids.length === 0 || !command) {
    return NextResponse.json({ error: 'tag, public_ids, and command are required' }, { status: 400 });
  }

  const updatedIds: string[] = [];

  for (const public_id of public_ids) {
    const encodedId = public_id.split('/').map(encodeURIComponent).join('/');

    // 1. Fetch current tags from Admin API
    const getRes = await fetch(
      `${base}/resources/image/upload/${encodedId}?tags=true`,
      { headers, cache: 'no-store' }
    );
    if (!getRes.ok) continue;
    const asset = await getRes.json() as { tags?: string[] };
    const currentTags: string[] = asset.tags ?? [];

    // 2. Compute new tag list
    const newTags =
      command === 'add'
        ? Array.from(new Set([...currentTags, tag]))
        : currentTags.filter((t) => t !== tag);

    // 3. Update resource tags via Admin API
    const body = new URLSearchParams();
    body.append('tags', newTags.join(','));

    const updateRes = await fetch(
      `${base}/resources/image/upload/${encodedId}`,
      {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      }
    );

    if (updateRes.ok) updatedIds.push(public_id);
  }

  return NextResponse.json({ public_ids: updatedIds });
}

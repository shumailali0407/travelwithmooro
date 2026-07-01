import type { Metadata } from 'next';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Photo Gallery | Travel With Mooro',
  description: 'Browse stunning photography from Hunza, Skardu, Fairy Meadows, Swat, and all destinations in northern Pakistan.',
};

interface CloudinaryResource {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
}

async function getWebsiteGalleryPhotos(): Promise<CloudinaryResource[]> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) return [];

  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/tags/website-gallery?max_results=500`,
      { headers: { Authorization: `Basic ${auth}` }, cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.resources ?? []) as CloudinaryResource[];
  } catch {
    return [];
  }
}

export default async function GalleryPage() {
  const photos = await getWebsiteGalleryPhotos();

  return (
    <div className="min-h-screen pt-20 pb-16 bg-gray-950">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h1 className="heading-xl text-white mb-3">Photo Gallery</h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            A visual journey through the stunning landscapes of northern Pakistan.
          </p>
        </div>

        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-gray-500 text-lg">No photos available yet.</p>
            <p className="text-gray-600 text-sm mt-2">Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 auto-rows-[200px]">
            {photos.map((photo, i) => (
              <div
                key={photo.public_id}
                className={`relative overflow-hidden rounded-2xl group cursor-pointer ${i === 0 ? 'col-span-2 row-span-2' : ''}`}
              >
                <Image
                  src={photo.secure_url}
                  alt={photo.public_id.split('/').pop() ?? 'Gallery photo'}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

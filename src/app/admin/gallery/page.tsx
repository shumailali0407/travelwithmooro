'use client';

import { useState, useEffect, useCallback } from 'react';
import { CldUploadWidget } from 'next-cloudinary';
import { Trash2, Star, Upload, ImageIcon, Plus, RefreshCw, Globe } from 'lucide-react';
import { toast } from 'sonner';

const WEBSITE_TAG = 'website-gallery';

interface CloudinaryResource {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  created_at: string;
  tags: string[];
}

function PhotoCard({
  photo,
  onDelete,
  onToggleWebsite,
  deleting,
  tagging,
}: {
  photo: CloudinaryResource;
  onDelete: (id: string) => void;
  onToggleWebsite: (photo: CloudinaryResource) => void;
  deleting: string | null;
  tagging: string | null;
}) {
  const isWebsite = photo.tags?.includes(WEBSITE_TAG);
  const isDeleting = deleting === photo.public_id;
  const isTagging = tagging === photo.public_id;
  const filename = photo.public_id.split('/').pop() ?? photo.public_id;

  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-44">
        <img
          src={photo.secure_url}
          alt={filename}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />

        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onToggleWebsite(photo)}
            disabled={isTagging}
            title={isWebsite ? 'Remove from website gallery' : 'Show on website gallery'}
            className={`p-1.5 rounded-lg backdrop-blur-sm transition-colors ${
              isWebsite
                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                : 'bg-white/80 text-gray-700 hover:bg-yellow-500 hover:text-white'
            }`}
          >
            {isTagging ? (
              <div className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Star className="w-3.5 h-3.5" fill={isWebsite ? 'currentColor' : 'none'} />
            )}
          </button>

          <button
            onClick={() => onDelete(photo.public_id)}
            disabled={isDeleting}
            title="Permanently delete from Cloudinary"
            className="p-1.5 bg-white/80 rounded-lg text-red-600 hover:bg-red-600 hover:text-white backdrop-blur-sm transition-colors"
          >
            {isDeleting ? (
              <div className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {isWebsite && (
          <div className="absolute top-2 left-2 pointer-events-none">
            <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500 text-white text-xs font-bold rounded-full">
              <Globe className="w-3 h-3" /> Website
            </span>
          </div>
        )}
      </div>

      <div className="p-2.5">
        <p className="text-xs text-gray-400 dark:text-gray-500 truncate" title={filename}>
          {filename}
        </p>
        <p className="text-xs text-gray-300 dark:text-gray-600 mt-0.5">
          {photo.format?.toUpperCase()} {photo.width}x{photo.height}
        </p>
      </div>
    </div>
  );
}

export default function AdminGalleryPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'website'>('all');
  const [photos, setPhotos] = useState<CloudinaryResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [tagging, setTagging] = useState<string | null>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cloudinary/images', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to load');
      setPhotos(data.resources as CloudinaryResource[]);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const websitePhotos = photos.filter((p) => p.tags?.includes(WEBSITE_TAG));

  const handleDelete = async (public_id: string) => {
    if (!confirm('Permanently delete this photo from Cloudinary? This cannot be undone.')) return;
    setDeleting(public_id);
    try {
      const res = await fetch('/api/cloudinary/images', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_ids: [public_id] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Delete failed');
      setPhotos((prev) => prev.filter((p) => p.public_id !== public_id));
      toast.success('Photo deleted permanently');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleWebsite = async (photo: CloudinaryResource) => {
    const isWebsite = photo.tags?.includes(WEBSITE_TAG);
    const command = isWebsite ? 'remove' : 'add';
    setTagging(photo.public_id);
    try {
      const res = await fetch('/api/cloudinary/tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag: WEBSITE_TAG, public_ids: [photo.public_id], command }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Tag operation failed');
      setPhotos((prev) =>
        prev.map((p) =>
          p.public_id === photo.public_id
            ? {
                ...p,
                tags: isWebsite
                  ? (p.tags ?? []).filter((t) => t !== WEBSITE_TAG)
                  : [...(p.tags ?? []), WEBSITE_TAG],
              }
            : p
        )
      );
      toast.success(isWebsite ? 'Removed from website gallery' : 'Added to website gallery');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Tag operation failed');
    } finally {
      setTagging(null);
    }
  };

  const handleUploaded = async (result: unknown, addToWebsite = false) => {
    const info = (result as { info: CloudinaryResource }).info;
    const newPhoto: CloudinaryResource = {
      public_id: info.public_id,
      secure_url: info.secure_url,
      width: info.width,
      height: info.height,
      format: info.format,
      created_at: info.created_at ?? new Date().toISOString(),
      tags: [],
    };

    if (addToWebsite) {
      try {
        const res = await fetch('/api/cloudinary/tag', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tag: WEBSITE_TAG, public_ids: [info.public_id], command: 'add' }),
        });
        if (res.ok) newPhoto.tags = [WEBSITE_TAG];
      } catch {
        // non-fatal
      }
    }

    setPhotos((prev) => [newPhoto, ...prev]);
    toast.success(addToWebsite ? 'Uploaded and added to website gallery' : 'Photo uploaded to Cloudinary');
  };

  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Gallery Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            {photos.length} photo{photos.length !== 1 ? 's' : ''} in Cloudinary · {websitePhotos.length} shown on website
          </p>
        </div>
        <button
          onClick={loadPhotos}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
        {(['all', 'website'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab === 'all'
              ? `All Photos (${photos.length})`
              : `Website Gallery (${websitePhotos.length})`}
          </button>
        ))}
      </div>

      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-gray-500 max-w-lg">
              All photos in Cloudinary. Hover a photo to star it (shows on website) or trash it (permanently deletes from Cloudinary).
            </p>
            <CldUploadWidget
              uploadPreset={uploadPreset}
              options={{
                folder: 'travelwithmooro/gallery',
                multiple: true,
                maxFiles: 20,
                resourceType: 'image',
                clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
                maxFileSize: 15000000,
                sources: ['local', 'url', 'camera'],
              }}
              onSuccess={(result) => handleUploaded(result, false)}
            >
              {({ open }) => (
                <button
                  onClick={() => open()}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  <Upload className="w-4 h-4" /> Upload Photos
                </button>
              )}
            </CldUploadWidget>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-gray-100 dark:bg-gray-800 h-52 animate-pulse" />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-16 text-center">
              <ImageIcon className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-500 font-medium">No photos yet</p>
              <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Click Upload Photos to add images</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {photos.map((photo) => (
                <PhotoCard
                  key={photo.public_id}
                  photo={photo}
                  onDelete={handleDelete}
                  onToggleWebsite={handleToggleWebsite}
                  deleting={deleting}
                  tagging={tagging}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'website' && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-gray-500 max-w-lg">
              Photos currently shown on the public{' '}
              <a href="/gallery" target="_blank" className="text-blue-600 hover:underline">/gallery</a>{' '}
              page. Upload directly here to auto-add to website, or star photos from All Photos.
              Un-starring removes from website but keeps the photo in Cloudinary.
            </p>
            <CldUploadWidget
              uploadPreset={uploadPreset}
              options={{
                folder: 'travelwithmooro/gallery',
                multiple: true,
                maxFiles: 20,
                resourceType: 'image',
                clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
                maxFileSize: 15000000,
                sources: ['local', 'url', 'camera'],
              }}
              onSuccess={(result) => handleUploaded(result, true)}
            >
              {({ open }) => (
                <button
                  onClick={() => open()}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" /> Add to Website Gallery
                </button>
              )}
            </CldUploadWidget>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-gray-100 dark:bg-gray-800 h-52 animate-pulse" />
              ))}
            </div>
          ) : websitePhotos.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-16 text-center">
              <Star className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-500 font-medium">No photos in website gallery</p>
              <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Star photos from All Photos or upload directly here</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {websitePhotos.map((photo) => (
                <PhotoCard
                  key={photo.public_id}
                  photo={photo}
                  onDelete={handleDelete}
                  onToggleWebsite={handleToggleWebsite}
                  deleting={deleting}
                  tagging={tagging}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

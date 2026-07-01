import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://travelwithmooro.com';
  const now = new Date();

  const staticRoutes = ['', '/trips', '/about', '/contact', '/blog', '/gallery'].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  // TODO: Add dynamic trip/blog slugs from Supabase
  return staticRoutes;
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, ArrowRight, Tag } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Travel Blog | Northern Pakistan Stories',
  description: 'Read travel guides, tips, and stories about Hunza, Skardu, Fairy Meadows, and more.',
};

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_image: string | null;
  reading_time: number;
  published_at: string | null;
  blog_categories: { name: string } | null;
}

const PLACEHOLDER = 'https://images.unsplash.com/photo-1585516482700-d3f1b7e5e3f3?w=800&q=80';

export default async function BlogPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('blogs')
    .select('id, slug, title, excerpt, cover_image, reading_time, published_at, blog_categories(name)')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  const posts = (data ?? []) as BlogPost[];
  const [featured, ...rest] = posts;

  if (posts.length === 0) {
    return (
      <div className="min-h-screen pt-20 pb-16 bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="heading-xl text-gray-900 dark:text-white mb-3">Travel Stories</h1>
          <p className="text-gray-500 dark:text-gray-400">No posts published yet. Check back soon!</p>
        </div>
      </div>
    );
  }
  const featuredCover = featured.cover_image?.startsWith('http') ? featured.cover_image : PLACEHOLDER;
  const featuredCategory = featured.blog_categories?.name ?? 'Article';
  const featuredDate = featured.published_at
    ? new Date(featured.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  return (
    <div className="min-h-screen pt-20 pb-16 bg-gray-50 dark:bg-gray-950">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h1 className="heading-xl text-gray-900 dark:text-white mb-3">Travel Stories</h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Guides, tips, and tales from the mountains of northern Pakistan.</p>
        </div>

        {/* Featured Post */}
        <Link href={`/blog/${featured.slug}`} className="group block bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-2xl transition-all mb-8">
          <div className="grid md:grid-cols-2">
            <div className="relative h-64 md:h-auto img-hover-zoom">
              <Image src={featuredCover} alt={featured.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <div className="p-8 flex flex-col justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold mb-4 w-fit">
                <Tag className="w-3 h-3" /> {featuredCategory}
              </span>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 transition-colors">{featured.title}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">{featured.excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {featured.reading_time} min read</span>
                {featuredDate && <span>{featuredDate}</span>}
              </div>
            </div>
          </div>
        </Link>

        {/* Post Grid */}
        {rest.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((post) => {
              const cover = post.cover_image?.startsWith('http') ? post.cover_image : PLACEHOLDER;
              const category = post.blog_categories?.name ?? 'Article';
              return (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all hover:-translate-y-1 duration-300">
                  <div className="relative h-48 img-hover-zoom">
                    <Image src={cover} alt={post.title} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">{category}</span>
                    <h3 className="font-bold text-gray-900 dark:text-white mt-1 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">{post.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.reading_time} min</span>
                      <span className="flex items-center gap-1 text-blue-600 font-semibold group-hover:gap-2 transition-all">Read <ArrowRight className="w-3 h-3" /></span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, Calendar, Tag, ArrowLeft, Share2, ArrowRight } from 'lucide-react';

const posts: Record<string, {
  slug: string; title: string; excerpt: string; cover: string; category: string;
  read_time: number; date: string; author: string; author_image: string;
  content: string[];
}> = {
  'complete-guide-hunza-valley': {
    slug: 'complete-guide-hunza-valley',
    title: 'The Complete Guide to Hunza Valley 2025',
    excerpt: 'Everything you need to know before visiting the crown jewel of Pakistan — from best hotels to hidden gems.',
    cover: 'https://images.unsplash.com/photo-1585516482700-d3f1b7e5e3f3?w=1200&q=85',
    category: 'Destination Guide',
    read_time: 12,
    date: 'January 15, 2025',
    author: 'Mohammad Mooro',
    author_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    content: [
      'Hunza Valley, nestled at an altitude of 2,400 meters in the Karakoram range, is widely considered the most beautiful valley in Pakistan — and arguably one of the most stunning on earth. Flanked by snow-capped peaks including Rakaposhi (7,788m) and Ultar Sar (7,388m), the valley offers jaw-dropping scenery at every turn.',
      '## Getting There',
      'The most convenient way to reach Hunza is by flying to Gilgit Airport from Islamabad (45-min flight). Alternatively, drive the Karakoram Highway from Islamabad — a 16–18 hour journey through some of the world\'s most dramatic road scenery. The KKH is fully paved and accessible year-round, though winter snowfall can sometimes cause temporary closures above Gilgit.',
      '## Best Time to Visit',
      'Hunza is beautiful in every season, but the peak times are: **Spring (April–May)**: Cherry and apricot blossoms transform the valley into a pink-and-white paradise. **Summer (June–September)**: Pleasant temperatures (20–28°C), all passes open, ideal for trekking. **Autumn (October)**: Golden foliage and apricots drying on rooftops — Instagram heaven.',
      '## Top Attractions',
      'The ancient **Baltit Fort** (900 years old) overlooks Karimabad and is the valley\'s crown jewel. The turquoise **Attabad Lake**, created by a 2010 landslide, offers stunning boat rides. **Passu Cones** — cathedral-like rock spires rising dramatically from the valley floor — are a photographer\'s dream. The drive to **Khunjerab Pass** (4,693m), the highest paved international border crossing, is a bucket-list road trip.',
      '## Where to Stay',
      'Hunza offers accommodation for all budgets. **Eagle\'s Nest** (Duikar) provides arguably the best mountain view from any hotel in Pakistan. **Serena Hunza** in Karimabad offers luxury in a prime location. For budget travelers, dozens of guesthouses in Karimabad offer clean rooms from PKR 2,000–4,000/night.',
      '## Travel Tips',
      'Carry warm clothes even in summer — evenings drop to 5–10°C. Altitude at Khunjerab Pass can cause headaches; acclimatize gradually. Cash is king in Hunza — carry enough PKR from Islamabad. Mobile coverage is available (Jazz/Telenor) in Karimabad but patchy above Passu.',
    ],
  },
  'fairy-meadows-trekking-tips': {
    slug: 'fairy-meadows-trekking-tips',
    title: "Fairy Meadows Trek: A Beginner's Guide",
    excerpt: "Planning your first trek to Fairy Meadows? Here's everything you need to know, from gear to route details.",
    cover: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=85',
    category: 'Trekking',
    read_time: 8,
    date: 'February 1, 2025',
    author: 'Bilal Ahmed',
    author_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
    content: [
      'Fairy Meadows (Nanga Parbat Base Camp Viewpoint) is one of Pakistan\'s most accessible mountain experiences. Sitting at 3,300m, these lush green meadows offer a face-to-face encounter with Nanga Parbat — the ninth highest mountain in the world and the "Killer Mountain."',
      '## The Route',
      'The journey begins at Raikot Bridge on the Karakoram Highway. From there, a 16km jeep track (the world\'s most dangerous according to some) winds up to Tato village (2,850m). The final 10km trek from Tato to Fairy Meadows takes 3–4 hours through pine forests.',
      '## Difficulty Level',
      'Moderate. The jeep ride is the most heart-stopping part — the track is single-lane with sheer drops. The trek itself is a steady uphill walk on good trail. No technical climbing required.',
      '## Essential Gear',
      'Layered clothing (temperature drops sharply at night), sturdy hiking boots, sunscreen (SPF 50+), sunglasses, headlamp, and a sleeping bag if camping. Tents and sleeping bags can be rented at Tato village.',
      '## Best Time',
      'May to September. The meadows are at peak beauty in July–August when wildflowers are in bloom.',
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = posts[slug];
  if (!post) return { title: 'Post Not Found' };
  return { title: `${post.title} | Travel With Mooro Blog`, description: post.excerpt };
}

function renderContent(content: string[]) {
  return content.map((block, i) => {
    if (block.startsWith('## ')) {
      return <h2 key={i} className="text-xl font-black text-gray-900 dark:text-white mt-8 mb-3">{block.replace('## ', '')}</h2>;
    }
    // Inline bold via ** **
    const parts = block.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
        {parts.map((part, j) =>
          part.startsWith('**') ? <strong key={j} className="text-gray-900 dark:text-white">{part.replace(/\*\*/g, '')}</strong> : part
        )}
      </p>
    );
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts[slug];
  if (!post) notFound();

  const relatedPosts = Object.values(posts).filter(p => p.slug !== slug).slice(0, 2);

  return (
    <div className="min-h-screen pt-16 bg-white dark:bg-gray-950">
      {/* Hero */}
      <div className="relative h-[45vh] min-h-[300px] overflow-hidden">
        <Image src={post.cover} alt={post.title} fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/20" />
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-8">
          <div className="container-custom max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 border border-white/30 backdrop-blur-sm rounded-full text-white text-xs font-semibold mb-3">
              <Tag className="w-3 h-3" /> {post.category}
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">{post.title}</h1>
          </div>
        </div>
      </div>

      <div className="container-custom max-w-3xl py-8">
        {/* Meta */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <Image src={post.author_image} alt={post.author} width={40} height={40} className="rounded-full ring-2 ring-blue-100" />
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">{post.author}</div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{post.date}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.read_time} min read</span>
              </div>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>

        {/* Content */}
        <article className="prose-custom">
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed font-medium mb-6">{post.excerpt}</p>
          {renderContent(post.content)}
        </article>

        {/* CTA */}
        <div className="mt-12 bg-gradient-to-br from-blue-900 via-blue-800 to-emerald-900 rounded-2xl p-6 text-white">
          <h3 className="font-bold text-lg mb-2">Ready to Experience This Yourself?</h3>
          <p className="text-blue-200 text-sm mb-4">Browse our guided tours to {post.category === 'Trekking' ? 'Fairy Meadows' : 'Hunza Valley'} and beyond.</p>
          <Link href="/trips" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors">
            Browse Tours <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Back */}
        <Link href="/blog" className="inline-flex items-center gap-2 mt-8 text-sm text-gray-500 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>

        {/* Related */}
        {relatedPosts.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-gray-900 dark:text-white mb-5">Related Articles</h3>
            <div className="grid sm:grid-cols-2 gap-5">
              {relatedPosts.map(p => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex gap-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors border border-gray-100 dark:border-gray-800">
                  <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0">
                    <Image src={p.cover} alt={p.title} fill className="object-cover" sizes="80px" />
                  </div>
                  <div>
                    <div className="text-xs text-blue-600 font-semibold mb-1">{p.category}</div>
                    <div className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-2">{p.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

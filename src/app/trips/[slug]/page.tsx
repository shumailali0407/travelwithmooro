import type { Metadata } from 'next';
import { TripDetailContent } from './TripDetailContent';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  // In production, fetch from Supabase
  return {
    title: `${slug.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')} | Travel With Mooro`,
    description: 'Book your adventure to northern Pakistan. View complete itinerary, inclusions, gallery and more.',
  };
}

export default async function TripDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TripDetailContent slug={slug} />;
}

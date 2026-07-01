import type { Metadata } from 'next';
import { TripsContent } from './TripsContent';

export const metadata: Metadata = {
  title: 'All Tours & Trips | Northern Pakistan Adventures',
  description: 'Browse all our tours to Hunza, Skardu, Fairy Meadows, Swat, Naran Kaghan and more. Filter by destination, budget, duration and difficulty.',
};

export default function TripsPage() {
  return <TripsContent />;
}

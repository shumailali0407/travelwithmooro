'use client';

import { usePathname } from 'next/navigation';
import { Footer } from './Footer';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export function PublicShell() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return (
    <>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

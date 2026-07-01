'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function WhatsAppButton() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') || '923001234567';
  const message = encodeURIComponent('Hello! I am interested in your tours to Northern Pakistan. Can you please share more details?');
  const href = `https://wa.me/${phone}?text=${message}`;

  return (
    <motion.div
      className="whatsapp-btn"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 2, type: 'spring', stiffness: 200 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link href={href} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Support">
        <MessageCircle className="w-7 h-7 text-white" fill="white" />
      </Link>
    </motion.div>
  );
}

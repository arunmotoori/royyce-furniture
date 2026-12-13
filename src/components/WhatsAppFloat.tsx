import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

export function WhatsAppFloat() {
  const { business } = useStorefront();
  const href = buildGeneralWhatsAppUrl(business.whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 px-4 py-3 bg-[#151719] text-[#F2EEE5] border border-[#B89B54]/60 shadow-lg hover:bg-[#B89B54] hover:text-[#101113] transition-colors whitespace-nowrap"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-xs font-semibold tracking-wider uppercase hidden sm:inline">
        WhatsApp Showroom
      </span>
    </a>
  );
}

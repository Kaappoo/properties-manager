'use client';

import { useEffect } from 'react';
import { trackWhatsappClick } from './trackEvent';

/** Tracks clicks on server-rendered WhatsApp links marked with data-wa-contact. */
export default function WhatsAppClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-wa-contact]');
      if (el) trackWhatsappClick({ contact: el.dataset.waContact ?? '', propertyId: el.dataset.waProperty });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}

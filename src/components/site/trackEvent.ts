'use client';

/**
 * Client-side tracking helpers. The ids come from the back-office
 * (Configurar Site > Google) and are exposed by <Analytics /> on window.
 */
type TrackingConfig = {
  googleAdsId: string;
  whatsappConversionLabel: string;
  leadConversionLabel: string;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __siteTracking?: TrackingConfig;
  }
}

function conversion(label: string) {
  const cfg = window.__siteTracking;
  if (cfg?.googleAdsId && label) {
    window.gtag?.('event', 'conversion', { send_to: `${cfg.googleAdsId}/${label}` });
  }
}

export function trackWhatsappClick(params: { contact: string; propertyId?: string }) {
  window.gtag?.('event', 'whatsapp_click', { contact_name: params.contact, property_id: params.propertyId });
  conversion(window.__siteTracking?.whatsappConversionLabel ?? '');
}

export function trackLeadSubmit(params: { propertyId?: string }) {
  window.gtag?.('event', 'generate_lead', { property_id: params.propertyId });
  conversion(window.__siteTracking?.leadConversionLabel ?? '');
}

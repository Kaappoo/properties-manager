import Script from 'next/script';
import type { SiteSettings } from '@/lib/site/settings';

/** Loads gtag.js once for Google Analytics 4 and/or Google Ads. */
export default function Analytics({ tracking }: { tracking: SiteSettings['tracking'] }) {
  const ids = [tracking.gaMeasurementId, tracking.googleAdsId].filter(Boolean);
  if (ids.length === 0) return null;

  const config = {
    googleAdsId: tracking.googleAdsId,
    whatsappConversionLabel: tracking.whatsappConversionLabel,
    leadConversionLabel: tracking.leadConversionLabel,
  };

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
window.__siteTracking = ${JSON.stringify(config).replace(/</g, '\\u003c')};
gtag('js', new Date());
${ids.map((id) => `gtag('config', ${JSON.stringify(id)});`).join('\n')}`}
      </Script>
    </>
  );
}

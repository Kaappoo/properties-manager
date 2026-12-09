import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site/format';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/login', '/register'] }],
    sitemap: siteUrl('/sitemap.xml'),
  };
}

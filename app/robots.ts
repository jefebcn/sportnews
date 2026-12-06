import type { MetadataRoute } from 'next';
import { SITO } from '@/lib/sito';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] }], sitemap: `${SITO.url}/sitemap.xml` };
}

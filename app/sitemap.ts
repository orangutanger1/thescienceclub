import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.thescienceclub.org';
  return ['', '/groups', '/competitions', '/media', '/officers', '/about'].map((p) => ({
    url: `${base}${p}/`,
  }));
}

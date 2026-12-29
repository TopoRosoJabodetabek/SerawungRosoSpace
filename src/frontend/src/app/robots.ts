import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/JoinSerawung', '/Artikel', '/Rosofunding'],
        disallow: ['/Admin/'],
      },
    ],
    sitemap: 'https://s-roso-space.pages.dev/sitemap.xml',
  };
}

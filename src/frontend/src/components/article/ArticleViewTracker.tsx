'use client';

import { useEffect } from 'react';
import { recordArticleView } from '@/lib/api';

export function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (slug) recordArticleView(slug);
  }, [slug]);

  return null;
}

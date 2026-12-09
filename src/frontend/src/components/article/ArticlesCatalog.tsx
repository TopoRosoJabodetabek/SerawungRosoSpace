'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Search, User } from 'lucide-react';
import { ArticleItem, resolveDriveMediaUrl } from '@/lib/api';

export function ArticlesCatalog({ articles }: { articles: ArticleItem[] }) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => {
      (a.tags_csv || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => set.add(t.startsWith('#') ? t : `#${t}`));
    });
    return Array.from(set);
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return articles.filter((a) => {
      const matchQuery =
        !q ||
        a.judul.toLowerCase().includes(q) ||
        a.ringkasan.toLowerCase().includes(q) ||
        a.penulis.toLowerCase().includes(q);
      const matchTag =
        !activeTag ||
        (a.tags_csv || '').toLowerCase().includes(activeTag.replace(/^#/, '').toLowerCase());
      return matchQuery && matchTag;
    });
  }, [articles, query, activeTag]);

  return (
    <div className="space-y-8">
      {/* Search & Tag Filter */}
      <div className="ksi-soft-section p-5 space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-slate"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul artikel, penulis, atau topik..."
            className="ksi-input pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTag('')}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
              !activeTag
                ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                : 'border border-slate-200 bg-white text-ksi-charcoal hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200'
            }`}
          >
            Semua Topik
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                activeTag === tag
                  ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                  : 'border border-slate-200 bg-white text-ksi-navy hover:bg-ksi-softGold/50 dark:border-white/15 dark:bg-white/5 dark:text-ksi-gold'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="ksi-card p-10 text-center text-sm text-ksi-slate dark:text-slate-300">
          Tidak ada artikel yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((article) => {
            const tags = (article.tags_csv || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <article
                key={article.id}
                className="ksi-card-hover flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative h-44 w-full bg-ksi-softBlue dark:bg-ksi-deep">
                    {article.livery_url || article.foto_1_url ? (
                      <img
                        src={resolveDriveMediaUrl(article.livery_url || article.foto_1_url)}
                        alt={article.judul}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ksi-navy/30 dark:text-white/25">
                        <BookOpen className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-ksi-softGold px-2 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>

                    <h2 className="font-heading text-lg font-bold leading-snug text-ksi-charcoal dark:text-white">
                      <Link
                        href={`/Artikel/${article.slug}`}
                        className="hover:text-ksi-navy dark:hover:text-ksi-gold"
                      >
                        {article.judul}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-ksi-slate dark:text-slate-300">
                      {article.ringkasan}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-ksi-slate dark:border-white/10 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                    {article.penulis || 'Admin Toporoso'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
                    {new Date(article.published_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

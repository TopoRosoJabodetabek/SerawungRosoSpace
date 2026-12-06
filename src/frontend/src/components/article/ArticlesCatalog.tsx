'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Calendar, Search, User } from 'lucide-react';
import { ArticleItem } from '@/lib/api';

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
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul artikel, penulis, atau topik..."
            className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTag('')}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              !activeTag
                ? 'bg-emerald-400 text-slate-950'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Semua Topik
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                activeTag === tag
                  ? 'bg-emerald-400 text-slate-950'
                  : 'border border-white/15 bg-white/5 text-emerald-300 hover:bg-white/10'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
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
                className="glass-panel-hover flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div>
                  <div className="relative h-44 w-full bg-gradient-to-br from-emerald-900/50 via-slate-900 to-sky-900/50">
                    {article.livery_url || article.foto_1_url ? (
                      <img
                        src={article.livery_url || article.foto_1_url}
                        alt={article.judul}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">
                        <BookOpen className="h-10 w-10 opacity-40" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>

                    <h2 className="text-lg font-bold leading-snug text-white">
                      <Link href={`/Artikel/${article.slug}`} className="hover:text-emerald-300">
                        {article.judul}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-300">{article.ringkasan}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    {article.penulis || 'Admin Toporoso'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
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

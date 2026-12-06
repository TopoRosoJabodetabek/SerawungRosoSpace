import { fetchArticles } from '@/lib/api';
import { ArticlesCatalog } from '@/components/article/ArticlesCatalog';

export const runtime = 'edge';

export default async function ArtikelPage() {
  const articles = await fetchArticles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300">
          Portal Kabar &amp; Literasi
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Artikel &amp; Blog Serawung Roso
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Kumpulan tulisan, liputan kegiatan, dan arsip pemikiran komunitas yang otomatis
          terdokumentasi di Google Docs Toporoso.
        </p>
      </div>

      <ArticlesCatalog articles={articles} />
    </div>
  );
}

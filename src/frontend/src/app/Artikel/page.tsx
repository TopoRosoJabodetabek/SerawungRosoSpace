import { fetchArticles } from '@/lib/api';
import { ArticlesCatalog } from '@/components/article/ArticlesCatalog';

export const runtime = 'edge';

export default async function ArtikelPage() {
  const articles = await fetchArticles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex rounded-full bg-ksi-softGold px-3 py-1 text-xs font-bold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
          Portal Kabar &amp; Literasi KSI
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-ksi-navy dark:text-white sm:text-4xl">
          Artikel &amp; Blog Serawung Roso
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ksi-slate dark:text-slate-300">
          Kumpulan tulisan, liputan kegiatan, dan arsip pemikiran komunitas yang otomatis
          terdokumentasi di Google Docs Toporoso.
        </p>
      </div>

      <ArticlesCatalog articles={articles} />
    </div>
  );
}

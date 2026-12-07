'use client';

import { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import { MemberRecord, retranscribeMemberAudio } from '@/lib/api';
import { MemberAudioPlayer } from './MemberAudioPlayer';

interface MembersDirectoryTabProps {
  members: MemberRecord[];
  loading: boolean;
  token: string;
  onMemberTranscriptUpdated?: (memberId: string, transcript: string) => void;
}

type ViewMode = 'card' | 'list';
type SortBy = 'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'region_asc';
type MediaFilter = 'all' | 'audio' | 'doodle';

function formatTimestamp(raw?: string): string {
  if (!raw) return '-';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MembersDirectoryTab({
  members,
  loading,
  token,
  onMemberTranscriptUpdated,
}: MembersDirectoryTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [activityFilter, setActivityFilter] = useState('');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('newest');
  const [pageSize, setPageSize] = useState<number>(6);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [retranscribingId, setRetranscribingId] = useState<string | null>(null);
  const [retranscribeMsg, setRetranscribeMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleRetranscribe(member: MemberRecord) {
    if (!token || !member.voice_audio_url) return;
    setRetranscribingId(member.id);
    setRetranscribeMsg(null);
    const res = await retranscribeMemberAudio(token, member.id, member.voice_audio_url);
    setRetranscribingId(null);
    if (res.ok && res.transkrip_audio) {
      onMemberTranscriptUpdated?.(member.id, res.transkrip_audio);
      setRetranscribeMsg({
        ok: true,
        text: `Transkrip ${member.nama_panggilan || member.nama_lengkap} berhasil diperbarui & disimpan ke Google Sheets!`,
      });
    } else {
      setRetranscribeMsg({
        ok: false,
        text: res.error || 'Gagal melakukan Re-Transcribe audio.',
      });
    }
  }

  const uniqueRegions = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => {
      if (m.asal_daerah) set.add(m.asal_daerah);
    });
    return Array.from(set).sort();
  }, [members]);

  const uniqueActivities = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => {
      if (m.kategori_kegiatan) set.add(m.kategori_kegiatan);
    });
    return Array.from(set).sort();
  }, [members]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const filtered = members.filter((m) => {
      const matchSearch =
        !q ||
        (m.nama_lengkap || '').toLowerCase().includes(q) ||
        (m.nama_panggilan || '').toLowerCase().includes(q) ||
        (m.asal_daerah || '').toLowerCase().includes(q) ||
        (m.no_whatsapp || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.transkrip_audio || '').toLowerCase().includes(q);

      const matchRegion = !regionFilter || m.asal_daerah === regionFilter;
      const matchActivity = !activityFilter || m.kategori_kegiatan === activityFilter;
      const matchMedia =
        mediaFilter === 'all' ||
        (mediaFilter === 'audio' && Boolean(m.voice_audio_url)) ||
        (mediaFilter === 'doodle' && Boolean(m.doodle_kesan_url || m.doodle_tujuan_url));

      return matchSearch && matchRegion && matchActivity && matchMedia;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      }
      if (sortBy === 'name_asc') {
        return (a.nama_lengkap || '').localeCompare(b.nama_lengkap || '');
      }
      if (sortBy === 'name_desc') {
        return (b.nama_lengkap || '').localeCompare(a.nama_lengkap || '');
      }
      return (a.asal_daerah || '').localeCompare(b.asal_daerah || '');
    });
  }, [members, searchQuery, regionFilter, activityFilter, mediaFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  // Hanya slice & render data halaman aktif (data halaman lain semi-sleep di memori)
  const paginatedMembers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  function resetAllFilters() {
    setSearchQuery('');
    setRegionFilter('');
    setActivityFilter('');
    setMediaFilter('all');
    setSortBy('newest');
    setCurrentPage(1);
  }

  return (
    <section className="ksi-card p-6 space-y-5">
      {/* Header & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
            Daftar Sahabat Roso ({filteredAndSorted.length})
          </h2>
          <p className="text-xs text-ksi-slate dark:text-slate-300">
            Menampilkan {paginatedMembers.length} dari {filteredAndSorted.length} data • Halaman {safePage} / {totalPages}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Per Page Selector */}
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ksi-slate dark:text-slate-300">
            <span>Per Halaman:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-ksi-navy dark:border-white/15 dark:bg-ksi-deep dark:text-white"
            >
              <option value={6}>6</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={50}>50</option>
            </select>
          </label>

          {/* Card / List Toggle */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-ksi-softBlue/60 p-0.5 dark:border-white/15 dark:bg-white/10"
            role="group"
            aria-label="Mode Tampilan Data"
          >
            <button
              type="button"
              onClick={() => setViewMode('card')}
              title="Tampilan Card"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'card'
                  ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                  : 'text-ksi-slate hover:text-ksi-navy dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Card</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="Tampilan List"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                  : 'text-ksi-slate hover:text-ksi-navy dark:text-slate-300'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Komprehensif & Sort Bar */}
      <div className="ksi-soft-section p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Filter &amp; Urutkan Data
          </span>
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ksi-royal hover:underline dark:text-ksi-gold"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ksi-slate"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama, WA, email..."
              className="ksi-input py-2 pl-8 text-xs"
            />
          </div>

          {/* Filter Daerah */}
          <select
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="ksi-input py-2 text-xs"
          >
            <option value="">Semua Daerah ({uniqueRegions.length})</option>
            {uniqueRegions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>

          {/* Filter Kegiatan */}
          <select
            value={activityFilter}
            onChange={(e) => {
              setActivityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="ksi-input py-2 text-xs"
          >
            <option value="">Semua Kegiatan ({uniqueActivities.length})</option>
            {uniqueActivities.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>

          {/* Filter Media */}
          <select
            value={mediaFilter}
            onChange={(e) => {
              setMediaFilter(e.target.value as MediaFilter);
              setCurrentPage(1);
            }}
            className="ksi-input py-2 text-xs"
          >
            <option value="all">Semua Media</option>
            <option value="audio">Punya Rekaman Suara</option>
            <option value="doodle">Punya Doodle WebP</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="ksi-input py-2 text-xs font-semibold"
          >
            <option value="newest">Sort: Terbaru (Timestamp ↓)</option>
            <option value="oldest">Sort: Terlama (Timestamp ↑)</option>
            <option value="name_asc">Sort: Nama (A → Z)</option>
            <option value="name_desc">Sort: Nama (Z → A)</option>
            <option value="region_asc">Sort: Daerah (A → Z)</option>
          </select>
        </div>
      </div>

      {retranscribeMsg && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
            retranscribeMsg.ok
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300'
          }`}
        >
          {retranscribeMsg.text}
        </div>
      )}

      {/* Content: Loading / Empty / Card / List */}
      {loading ? (
        <p className="py-8 text-center text-sm text-ksi-slate dark:text-slate-300">
          Memuat data dari Google Sheets...
        </p>
      ) : paginatedMembers.length === 0 ? (
        <p className="py-8 text-center text-sm text-ksi-slate dark:text-slate-300">
          Belum ada data pendaftar yang cocok dengan filter.
        </p>
      ) : viewMode === 'card' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {paginatedMembers.map((m) => (
            <div key={m.id} className="ksi-soft-section p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-ksi-navy dark:text-white">
                    {m.nama_lengkap}{' '}
                    <span className="text-xs font-normal text-ksi-teal dark:text-ksi-gold">
                      ({m.nama_panggilan})
                    </span>
                  </h3>
                  <p className="text-xs text-ksi-slate dark:text-slate-300">
                    {m.asal_daerah} • WA: {m.no_whatsapp} {m.email ? `• ${m.email}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-ksi-softGold px-2.5 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
                  {m.kategori_kegiatan}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[11px] text-ksi-slate dark:text-slate-400">
                <Clock className="h-3 w-3 text-ksi-royal dark:text-ksi-gold" aria-hidden="true" />
                <span>Daftar: {formatTimestamp(m.created_at)}</span>
              </div>

              {m.transkrip_audio && (
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-ksi-charcoal dark:border-white/10 dark:bg-ksi-deep/60 dark:text-slate-200">
                  <span className="mb-1 block font-semibold text-ksi-navy dark:text-ksi-gold">
                    Transkrip Suara:
                  </span>
                  {m.transkrip_audio}
                </div>
              )}

              {m.voice_audio_url && (
                <MemberAudioPlayer
                  url={m.voice_audio_url}
                  transcript={m.transkrip_audio}
                  retranscribing={retranscribingId === m.id}
                  onRetranscribe={() => handleRetranscribe(m)}
                />
              )}

              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                {m.doodle_kesan_url && (
                  <a
                    href={m.doodle_kesan_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-ksi-navy hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Doodle Kesan</span>
                  </a>
                )}
                {m.doodle_tujuan_url && (
                  <a
                    href={m.doodle_tujuan_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-ksi-navy hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Doodle Tujuan</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST / TABLE VIEW */
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase text-ksi-slate dark:border-white/10">
                <th className="py-2.5 pr-3">Nama &amp; Panggilan</th>
                <th className="py-2.5 pr-3">Daerah</th>
                <th className="py-2.5 pr-3">Kontak (WA / Email)</th>
                <th className="py-2.5 pr-3">Kegiatan</th>
                <th className="py-2.5 pr-3">Timestamp</th>
                <th className="py-2.5 text-right">Media</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMembers.map((m) => (
                <tr key={m.id} className="border-b border-slate-100 dark:border-white/5">
                  <td className="py-3 pr-3">
                    <p className="font-bold text-ksi-navy dark:text-white">{m.nama_lengkap}</p>
                    <p className="text-[11px] text-ksi-teal dark:text-ksi-gold">({m.nama_panggilan})</p>
                  </td>
                  <td className="py-3 pr-3">{m.asal_daerah || '-'}</td>
                  <td className="py-3 pr-3">
                    <p>{m.no_whatsapp}</p>
                    <p className="text-[11px] text-ksi-slate">{m.email || '-'}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-ksi-softGold px-2 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
                      {m.kategori_kegiatan}
                    </span>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap text-ksi-slate dark:text-slate-300">
                    {formatTimestamp(m.created_at)}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex flex-col items-end gap-1.5">
                      {m.voice_audio_url && <MemberAudioPlayer url={m.voice_audio_url} compact />}
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {m.doodle_kesan_url && (
                          <a
                            href={m.doodle_kesan_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded bg-ksi-softBlue px-2 py-0.5 font-medium text-ksi-navy dark:bg-white/10 dark:text-white"
                          >
                            Doodle 1
                          </a>
                        )}
                        {m.doodle_tujuan_url && (
                          <a
                            href={m.doodle_tujuan_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded bg-ksi-softBlue px-2 py-0.5 font-medium text-ksi-navy dark:bg-white/10 dark:text-white"
                          >
                            Doodle 2
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue disabled:opacity-40 dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            &larr; Sebelumnya
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setCurrentPage(pg)}
                className={`h-8 w-8 rounded-lg text-xs font-bold transition-all ${
                  pg === safePage
                    ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                    : 'bg-ksi-softBlue/60 text-ksi-navy hover:bg-ksi-softBlue dark:bg-white/10 dark:text-slate-200'
                }`}
              >
                {pg}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="ksi-btn-ocean rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-40 dark:bg-ksi-gold-grad dark:text-ksi-deep"
          >
            Selanjutnya &rarr;
          </button>
        </div>
      )}
    </section>
  );
}

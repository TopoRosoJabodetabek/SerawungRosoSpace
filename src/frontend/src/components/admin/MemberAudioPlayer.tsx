'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Captions, Pause, Play, RefreshCw, Volume2 } from 'lucide-react';
import { API_BASE } from '@/lib/api';

interface MemberAudioPlayerProps {
  url: string;
  compact?: boolean;
  transcript?: string;
  onRetranscribe?: () => Promise<void>;
  retranscribing?: boolean;
}

const WAVE_HEIGHTS = [
  35, 60, 85, 45, 95, 70, 50, 90, 65, 40, 80, 100, 55, 75,
  45, 85, 60, 95, 50, 70, 90, 40, 65, 80, 50, 75, 45, 60,
];

function resolveStreamUrl(rawUrl: string): string {
  const match = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/) || rawUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `${API_BASE}/api/media/drive/${match[1]}`;
  }
  return rawUrl;
}

function formatSec(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return '00:00';
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

export function MemberAudioPlayer({
  url,
  compact = false,
  transcript = '',
  onRetranscribe,
  retranscribing = false,
}: MemberAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const streamUrl = useMemo(() => resolveStreamUrl(url), [url]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {});
      setPlaying(true);
      setHasPlayed(true);
    }
  }

  function seekToBar(index: number) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = ((index + 0.5) / WAVE_HEIGHTS.length) * duration;
  }

  const progressRatio = duration > 0 ? currentTime / duration : 0;
  const words = useMemo(
    () => (transcript ? transcript.trim().split(/\s+/).filter(Boolean) : []),
    [transcript]
  );
  const activeWordCount =
    playing && words.length > 0
      ? Math.max(1, Math.ceil(progressRatio * words.length))
      : words.length;

  return (
    <div className={compact ? 'min-w-[200px] space-y-1.5' : 'w-full space-y-2'}>
      <div
        className={`flex items-center gap-3 rounded-xl border border-ksi-navy/15 bg-white/90 px-3 py-2 dark:border-white/15 dark:bg-ksi-deep/80 ${
          compact ? 'min-w-[200px]' : 'w-full'
        }`}
      >
      <audio ref={audioRef} src={streamUrl} preload="metadata" />

      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Jeda Audio' : 'Putar Audio'}
        className="ksi-btn-ocean flex h-8 w-8 shrink-0 items-center justify-center rounded-full dark:bg-ksi-gold-grad dark:text-ksi-deep"
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
        )}
      </button>

      {/* Waveform Bars */}
      <div
        className="flex flex-1 items-center gap-[3px] h-7 cursor-pointer"
        role="slider"
        aria-label="Waveform Audio"
        aria-valuenow={Math.round(progressRatio * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {WAVE_HEIGHTS.map((h, idx) => {
          const barRatio = (idx + 1) / WAVE_HEIGHTS.length;
          const active = barRatio <= progressRatio;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => seekToBar(idx)}
              aria-label={`Loncat ke ${Math.round(barRatio * 100)}%`}
              className={`flex-1 rounded-full transition-all duration-150 ${
                active
                  ? 'bg-ksi-gold'
                  : playing
                    ? 'bg-ksi-royal/45 dark:bg-white/30'
                    : 'bg-ksi-navy/25 dark:bg-white/20'
              }`}
              style={{
                height: `${playing && active ? Math.min(100, h + 10) : h}%`,
              }}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-1 font-mono text-[10px] font-semibold text-ksi-slate dark:text-slate-300 shrink-0">
        <Volume2 className="h-3 w-3 text-ksi-teal dark:text-ksi-gold" aria-hidden="true" />
        <span>
          {formatSec(currentTime)}
          {duration > 0 ? `/${formatSec(duration)}` : ''}
        </span>
      </div>

      {onRetranscribe && !compact && (
        <button
          type="button"
          onClick={onRetranscribe}
          disabled={retranscribing}
          title="Re-Transcribe ulang audio dengan Gemini AI & simpan ke Google Sheets"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-ksi-navy to-ksi-ocean px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-all hover:brightness-110 disabled:opacity-50 dark:from-ksi-gold dark:to-amber-400 dark:text-ksi-deep"
        >
          <RefreshCw
            className={`h-3 w-3 ${retranscribing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{retranscribing ? 'Memproses...' : 'Re-Transcribe'}</span>
        </button>
      )}
    </div>

      {/* Subtitle Sinkron saat Audio Diputar */}
      {!compact && (hasPlayed || playing) && transcript && (
        <div className="rounded-xl border border-ksi-gold/30 bg-ksi-deep px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-sm">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ksi-gold">
            <Captions className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{playing ? 'Subtitle Live' : 'Subtitle Tersimpan'}</span>
          </div>
          <p className="flex flex-wrap gap-x-1 gap-y-0.5">
            {words.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className={
                  playing
                    ? i < activeWordCount
                      ? 'text-ksi-gold font-semibold transition-colors duration-150'
                      : 'text-white/55 transition-colors duration-150'
                    : 'text-white/95'
                }
              >
                {w}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

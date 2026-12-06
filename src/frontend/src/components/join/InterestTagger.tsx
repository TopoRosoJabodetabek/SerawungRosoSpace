'use client';

import { KeyboardEvent, useState } from 'react';
import { Hash, Plus, X } from 'lucide-react';

interface InterestTaggerProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

const SUGGESTIONS = [
  'Spiritualitas',
  'Seni & Budaya',
  'Kewirausahaan',
  'Literasi',
  'Lingkungan',
  'Sosial Kemanusiaan',
  'Teknologi',
  'Kriya & Artisan',
];

export function InterestTagger({ tags, onChange }: InterestTaggerProps) {
  const [input, setInput] = useState('');

  function addTag(raw: string) {
    const clean = raw.trim().replace(/^#/, '');
    if (!clean || tags.includes(clean)) return;
    onChange([...tags, clean]);
    setInput('');
  }

  function removeTag(target: string) {
    onChange(tags.filter((t) => t !== target));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Hash
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik minat lalu tekan Enter..."
            className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => addTag(input)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/20 px-4 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/30"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Selected Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200"
            >
              #{tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Hapus ${tag}`}
                className="rounded-full p-0.5 hover:bg-white/10"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Suggestions */}
      <div>
        <p className="mb-2 text-xs text-slate-400">Pilihan cepat:</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.filter((s) => !tags.includes(s)).map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => addTag(sug)}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
            >
              + {sug}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

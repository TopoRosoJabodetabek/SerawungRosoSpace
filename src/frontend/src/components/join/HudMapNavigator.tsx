'use client';

import { useEffect, useMemo, useState } from 'react';
import { Crosshair, MapPin, Search } from 'lucide-react';

export interface RegionItem {
  name: string;
  province: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
}

interface HudMapNavigatorProps {
  value: string;
  onChange: (regionName: string, coords: string) => void;
}

export function HudMapNavigator({ value, onChange }: HudMapNavigatorProps) {
  const [regions, setRegions] = useState<RegionItem[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetch('/data/indonesia-regions.json')
      .then((r) => r.json())
      .then((data: RegionItem[]) => setRegions(data))
      .catch(() => setRegions([]));
  }, []);

  const filtered = useMemo(() => {
    const q = filter.toLowerCase();
    return regions.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.province.toLowerCase().includes(q)
    );
  }, [regions, filter]);

  const selected = useMemo(
    () => regions.find((r) => r.name === value) || null,
    [regions, value]
  );

  return (
    <div className="space-y-4">
      {/* Search + Dropdown Daerah */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter kota / provinsi..."
            className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <select
          value={value}
          onChange={(e) => {
            const picked = regions.find((r) => r.name === e.target.value);
            onChange(
              e.target.value,
              picked ? `${picked.lat},${picked.lng}` : ''
            );
          }}
          className="w-full rounded-xl border border-white/15 bg-slate-900/90 px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
        >
          <option value="">-- Pilih Asal Daerah ({filtered.length}) --</option>
          {filtered.map((r) => (
            <option key={r.name} value={r.name}>
              {r.name} — {r.province}
            </option>
          ))}
        </select>
      </div>

      {/* HUD Map Navigator SVG */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-slate-950/80 p-4">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-emerald-300/90">
          <span className="inline-flex items-center gap-1.5">
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            HUD NAVIGATOR // NUSANTARA RADAR
          </span>
          <span>
            {selected
              ? `LOCKED: ${selected.lat.toFixed(2)}, ${selected.lng.toFixed(2)}`
              : 'STANDBY'}
          </span>
        </div>

        <svg
          viewBox="0 0 900 340"
          className="h-48 w-full sm:h-56"
          role="img"
          aria-label="Peta HUD Navigator Indonesia"
        >
          {/* HUD Grid Lines */}
          <defs>
            <pattern id="hud-grid" width="45" height="45" patternUnits="userSpaceOnUse">
              <path
                d="M 45 0 L 0 0 0 45"
                fill="none"
                stroke="rgba(52, 211, 153, 0.12)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="900" height="340" fill="url(#hud-grid)" />

          {/* Stylized Archipelago Silhouette Paths */}
          <g fill="rgba(56, 189, 248, 0.14)" stroke="rgba(56, 189, 248, 0.45)" strokeWidth="1.5">
            {/* Sumatera */}
            <path d="M85,55 L140,80 L195,145 L260,220 L240,235 L165,165 L95,95 Z" />
            {/* Jawa */}
            <path d="M285,235 L445,250 L445,268 L285,252 Z" />
            {/* Bali - NTT */}
            <path d="M452,268 L595,290 L590,302 L450,278 Z" />
            {/* Kalimantan */}
            <path d="M335,125 L455,105 L480,165 L435,205 L345,195 Z" />
            {/* Sulawesi */}
            <path d="M505,125 L595,115 L565,155 L575,210 L510,225 L515,170 Z" />
            {/* Maluku & Papua */}
            <path d="M635,125 L665,140 L655,205 L625,190 Z" />
            <path d="M685,145 L845,165 L850,235 L735,215 L685,175 Z" />
          </g>

          {/* All Region Nodes */}
          {regions.map((r) => (
            <circle
              key={r.name}
              cx={r.x}
              cy={r.y}
              r={selected?.name === r.name ? 5 : 2.5}
              fill={selected?.name === r.name ? '#34d399' : '#38bdf8'}
              opacity={selected?.name === r.name ? 1 : 0.45}
              className="cursor-pointer"
              onClick={() => onChange(r.name, `${r.lat},${r.lng}`)}
            />
          ))}

          {/* Target Crosshair on Selected City */}
          {selected && (
            <g>
              <line
                x1={selected.x}
                y1="0"
                x2={selected.x}
                y2="340"
                stroke="#34d399"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <line
                x1="0"
                y1={selected.y}
                x2="900"
                y2={selected.y}
                stroke="#34d399"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <circle
                cx={selected.x}
                cy={selected.y}
                r="16"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.5"
              />
              <circle
                cx={selected.x}
                cy={selected.y}
                r="26"
                fill="none"
                stroke="#34d399"
                strokeWidth="1"
                opacity="0.4"
              />
            </g>
          )}
        </svg>

        {selected && (
          <div className="mt-2 flex items-center gap-2 text-xs text-emerald-300">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Terpilih: <strong>{selected.name}</strong> ({selected.province})
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

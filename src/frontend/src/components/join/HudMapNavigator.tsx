'use client';

import { useEffect, useMemo, useState } from 'react';
import { Crosshair, MapPin, Search } from 'lucide-react';
import indonesiaMap from '@svg-maps/indonesia';
import { Skeleton } from '@/components/ui/Skeleton';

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

const PROVINCE_TO_ID: Record<string, string> = {
  'Aceh': 'id-ac',
  'Sumatera Utara': 'id-su',
  'Sumatera Barat': 'id-sb',
  'Riau': 'id-ri',
  'Kepulauan Riau': 'id-kr',
  'Jambi': 'id-ja',
  'Sumatera Selatan': 'id-ss',
  'Bangka Belitung': 'id-bb',
  'Bengkulu': 'id-be',
  'Lampung': 'id-la',
  'DKI Jakarta': 'id-jk',
  'Banten': 'id-bt',
  'Jawa Barat': 'id-jb',
  'Jawa Tengah': 'id-jt',
  'DI Yogyakarta': 'id-yo',
  'Jawa Timur': 'id-ji',
  'Bali': 'id-ba',
  'Nusa Tenggara Barat': 'id-nb',
  'Nusa Tenggara Timur': 'id-nt',
  'Kalimantan Barat': 'id-kb',
  'Kalimantan Tengah': 'id-kt',
  'Kalimantan Selatan': 'id-ks',
  'Kalimantan Timur': 'id-ki',
  'Kalimantan Utara': 'id-ku',
  'Sulawesi Utara': 'id-sa',
  'Gorontalo': 'id-go',
  'Sulawesi Tengah': 'id-st',
  'Sulawesi Barat': 'id-sr',
  'Sulawesi Selatan': 'id-sn',
  'Sulawesi Tenggara': 'id-sg',
  'Maluku': 'id-ma',
  'Maluku Utara': 'id-mu',
  'Papua Barat': 'id-pb',
  'Papua Barat Daya': 'id-pb',
  'Papua': 'id-pa',
};

const ID_TO_PROVINCE: Record<string, string> = Object.fromEntries(
  Object.entries(PROVINCE_TO_ID).map(([prov, id]) => [id, prov])
);

/**
 * Memproyeksikan koordinat geografis (lat, lng) ke koordinat SVG @svg-maps/indonesia.
 */
function projectGeoToSvg(lat: number, lng: number): { x: number; y: number } {
  if (lat === 0 && lng === 0) {
    return { x: 745, y: 58 };
  }
  return {
    x: (lng - 94.75) * 17.18,
    y: 128 - lat * 17.4,
  };
}

export function HudMapNavigator({ value, onChange }: HudMapNavigatorProps) {
  const [regions, setRegions] = useState<RegionItem[]>([]);
  const [loadingRegions, setLoadingRegions] = useState(true);
  const [filter, setFilter] = useState('');
  const [hoveredProv, setHoveredProv] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    fetch('/data/indonesia-regions.json')
      .then((r) => r.json())
      .then((data: RegionItem[]) => setRegions(data))
      .catch(() => setRegions([]))
      .finally(() => setLoadingRegions(false));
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

  const selectedProvinceId = selected ? PROVINCE_TO_ID[selected.province] || '' : '';
  const selectedSvgPos = selected ? projectGeoToSvg(selected.lat, selected.lng) : null;

  function handleProvinceClick(locId: string, locName: string) {
    const mappedProv = ID_TO_PROVINCE[locId] || locName;
    const matchedRegion = regions.find(
      (r) =>
        PROVINCE_TO_ID[r.province] === locId ||
        r.province.toLowerCase() === mappedProv.toLowerCase()
    );
    if (matchedRegion) {
      onChange(matchedRegion.name, `${matchedRegion.lat},${matchedRegion.lng}`);
    } else {
      onChange(locName, '');
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-slate"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter kota / provinsi..."
            className="ksi-input pl-10"
          />
        </div>

        <select
          value={value}
          onChange={(e) => {
            const picked = regions.find((r) => r.name === e.target.value);
            onChange(e.target.value, picked ? `${picked.lat},${picked.lng}` : '');
          }}
          className="ksi-input"
        >
          <option value="">-- Pilih Asal Daerah ({filtered.length}) --</option>
          {filtered.map((r) => (
            <option key={r.name} value={r.name}>
              {r.name} — {r.province}
            </option>
          ))}
        </select>
      </div>

      {/* HUD Map Navigator SVG — Presisi 34 Provinsi Indonesia */}
      {loadingRegions ? (
        <Skeleton className="h-56 w-full rounded-2xl sm:h-64" />
      ) : (
      <div className="relative overflow-hidden rounded-2xl border border-ksi-navy/25 bg-ksi-deep p-4 text-white shadow-inner">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-ksi-gold">
          <span className="inline-flex items-center gap-1.5">
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            KSI HUD NAVIGATOR // NUSANTARA PRECISION RADAR
          </span>
          <span>
            {hoveredProv
              ? `SCAN: ${hoveredProv.name.toUpperCase()}`
              : selected
                ? `LOCKED: ${selected.lat.toFixed(2)}, ${selected.lng.toFixed(2)}`
                : 'STANDBY — KLIK PROVINSI ATAU TITIK KOTA'}
          </span>
        </div>

        <svg
          viewBox="-12 20 818 304"
          className="h-52 w-full sm:h-64"
          role="img"
          aria-label="Peta Digital Presisi Indonesia"
        >
          <defs>
            <pattern id="hud-grid-precise" width="36" height="36" patternUnits="userSpaceOnUse">
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(234, 241, 248, 0.08)"
                strokeWidth="0.8"
              />
            </pattern>
            <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 182, 27, 0.35)" />
              <stop offset="100%" stopColor="rgba(255, 182, 27, 0)" />
            </radialGradient>
          </defs>

          <rect x="-12" y="20" width="818" height="304" fill="url(#hud-grid-precise)" />

          {/* 34 Provinsi Presisi (@svg-maps/indonesia) */}
          <g>
            {indonesiaMap.locations.map((loc) => {
              const isSelectedProv = selectedProvinceId === loc.id;
              const isHovered = hoveredProv?.id === loc.id;
              return (
                <path
                  key={loc.id}
                  d={loc.path}
                  onMouseEnter={() => setHoveredProv({ id: loc.id, name: loc.name })}
                  onMouseLeave={() => setHoveredProv(null)}
                  onClick={() => handleProvinceClick(loc.id, loc.name)}
                  fill={
                    isSelectedProv
                      ? 'rgba(255, 182, 27, 0.32)'
                      : isHovered
                        ? 'rgba(56, 189, 248, 0.35)'
                        : 'rgba(16, 60, 111, 0.72)'
                  }
                  stroke={
                    isSelectedProv
                      ? '#FFB61B'
                      : isHovered
                        ? '#7DD3FC'
                        : 'rgba(186, 230, 253, 0.45)'
                  }
                  strokeWidth={isSelectedProv || isHovered ? 1.15 : 0.65}
                  className="cursor-pointer transition-colors duration-150"
                >
                  <title>{loc.name}</title>
                </path>
              );
            })}
          </g>

          {/* Titik Kota Sahabat Roso */}
          {regions.map((r) => {
            const pos = projectGeoToSvg(r.lat, r.lng);
            const isSel = selected?.name === r.name;
            return (
              <circle
                key={r.name}
                cx={pos.x}
                cy={pos.y}
                r={isSel ? 4.5 : 2.3}
                fill={isSel ? '#FFB61B' : '#EAF1F8'}
                stroke={isSel ? '#082038' : 'none'}
                strokeWidth={isSel ? 1 : 0}
                opacity={isSel ? 1 : 0.65}
                className="cursor-pointer transition-all"
                onClick={() => onChange(r.name, `${r.lat},${r.lng}`)}
              >
                <title>
                  {r.name} ({r.province})
                </title>
              </circle>
            );
          })}

          {/* Crosshair Target Lock */}
          {selectedSvgPos && (
            <g className="pointer-events-none">
              <circle cx={selectedSvgPos.x} cy={selectedSvgPos.y} r="30" fill="url(#radar-glow)" />
              <line
                x1={selectedSvgPos.x}
                y1="20"
                x2={selectedSvgPos.x}
                y2="324"
                stroke="#FFB61B"
                strokeWidth="0.9"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <line
                x1="-12"
                y1={selectedSvgPos.y}
                x2="806"
                y2={selectedSvgPos.y}
                stroke="#FFB61B"
                strokeWidth="0.9"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <circle
                cx={selectedSvgPos.x}
                cy={selectedSvgPos.y}
                r="14"
                fill="none"
                stroke="#FFB61B"
                strokeWidth="1.4"
              />
              <circle
                cx={selectedSvgPos.x}
                cy={selectedSvgPos.y}
                r="24"
                fill="none"
                stroke="#FFB61B"
                strokeWidth="0.9"
                opacity="0.45"
              />
            </g>
          )}
        </svg>

        {selected && (
          <div className="mt-2 flex items-center gap-2 text-xs text-ksi-goldLight">
            <MapPin className="h-3.5 w-3.5 text-ksi-gold" aria-hidden="true" />
            <span>
              Terpilih: <strong>{selected.name}</strong> ({selected.province})
            </span>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

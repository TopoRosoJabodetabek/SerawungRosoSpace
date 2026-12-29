'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CountryDialOption {
  iso: string;
  name: string;
  dial: string;
}

export const COUNTRY_DIAL_OPTIONS: CountryDialOption[] = [
  { iso: 'ID', name: 'Indonesia', dial: '+62' },
  { iso: 'MY', name: 'Malaysia', dial: '+60' },
  { iso: 'SG', name: 'Singapura', dial: '+65' },
  { iso: 'BN', name: 'Brunei', dial: '+673' },
  { iso: 'AU', name: 'Australia', dial: '+61' },
  { iso: 'JP', name: 'Jepang', dial: '+81' },
  { iso: 'KR', name: 'Korea Selatan', dial: '+82' },
  { iso: 'SA', name: 'Arab Saudi', dial: '+966' },
  { iso: 'US', name: 'Amerika Serikat', dial: '+1' },
  { iso: 'GB', name: 'Inggris', dial: '+44' },
  { iso: 'NL', name: 'Belanda', dial: '+31' },
  { iso: 'DE', name: 'Jerman', dial: '+49' },
  { iso: 'TH', name: 'Thailand', dial: '+66' },
  { iso: 'PH', name: 'Filipina', dial: '+63' },
];

/**
 * Mengelompokkan digit nomor lokal dengan tanda hubung (mis. 812-4567-890).
 */
export function formatLocalPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '').slice(0, 15);
  if (!digits) return '';
  const parts: string[] = [];
  parts.push(digits.slice(0, 3));
  if (digits.length > 3) parts.push(digits.slice(3, 7));
  if (digits.length > 7) parts.push(digits.slice(7, 11));
  if (digits.length > 11) parts.push(digits.slice(11, 15));
  return parts.join('-');
}

function CountryFlag({ iso }: { iso: string }) {
  switch (iso) {
    case 'ID':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="8" fill="#E11D48" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
        </svg>
      );
    case 'MY':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="3" fill="#DC2626" />
          <rect y="6" width="24" height="3" fill="#DC2626" />
          <rect y="12" width="24" height="4" fill="#DC2626" />
          <rect width="12" height="9" fill="#1E3A8A" />
          <circle cx="6" cy="4.5" r="2.2" fill="#FACC15" />
        </svg>
      );
    case 'SG':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="8" fill="#EF4444" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
          <circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'JP':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4" fill="#DC2626" />
        </svg>
      );
    case 'NL':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="5.3" fill="#AE1C28" />
          <rect y="5.3" width="24" height="5.4" fill="#FFFFFF" />
          <rect y="10.7" width="24" height="5.3" fill="#21468B" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="5.3" fill="#111827" />
          <rect y="5.3" width="24" height="5.4" fill="#DC2626" />
          <rect y="10.7" width="24" height="5.3" fill="#FACC15" />
        </svg>
      );
    case 'TH':
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/15" aria-hidden="true">
          <rect width="24" height="16" fill="#DC2626" />
          <rect y="2.5" width="24" height="11" fill="#FFFFFF" />
          <rect y="5" width="24" height="6" fill="#1E3A8A" />
        </svg>
      );
    default:
      return (
        <span className="inline-flex h-4 w-6 shrink-0 items-center justify-center rounded-[3px] bg-ksi-softBlue text-[9px] font-bold text-ksi-navy ring-1 ring-black/10 dark:bg-white/15 dark:text-white">
          {iso}
        </span>
      );
  }
}

interface PhoneInputWithCountryProps {
  countryDial: string;
  onCountryDialChange: (dial: string) => void;
  value: string;
  onChange: (formattedValue: string) => void;
  placeholder?: string;
}

export function PhoneInputWithCountry({
  countryDial,
  onCountryDialChange,
  value,
  onChange,
  placeholder = '812-4567-890',
}: PhoneInputWithCountryProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const selected =
    COUNTRY_DIAL_OPTIONS.find((c) => c.dial === countryDial) || COUNTRY_DIAL_OPTIONS[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-ksi-ocean focus-within:ring-2 focus-within:ring-ksi-ocean/20 dark:border-white/15 dark:bg-ksi-deep/80">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex shrink-0 items-center gap-2 border-r border-slate-200 bg-ksi-softBlue px-3.5 py-3.5 text-sm font-bold text-ksi-navy transition-colors hover:bg-ksi-softBlue/80 dark:border-white/15 dark:bg-white/10 dark:text-ksi-gold"
        >
          <CountryFlag iso={selected.iso} />
          <span>{selected.dial}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
        </button>
        <div className="relative flex flex-1 items-center">
          <input
            type="tel"
            inputMode="numeric"
            value={value}
            onChange={(e) => onChange(formatLocalPhoneDigits(e.target.value))}
            placeholder={placeholder}
            className="w-full bg-transparent py-3.5 pl-4 pr-11 text-base tracking-wide text-ksi-charcoal placeholder:text-ksi-slate/70 focus:outline-none dark:text-white"
          />
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute right-3.5 h-5 w-5 text-[#25D366] drop-shadow-sm"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5.016-4.375-5.172-4.578-.141-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.516-.156.172-.328.391-.469.531-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.141.703-.078.188-.219.813-.953 1.031-1.281.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z" />
          </svg>
        </div>
      </div>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-30 mt-1.5 max-h-60 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/15 dark:bg-ksi-deep"
        >
          {COUNTRY_DIAL_OPTIONS.map((opt) => {
            const isSelected = opt.dial === selected.dial && opt.iso === selected.iso;
            return (
              <li key={opt.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onCountryDialChange(opt.dial);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-ksi-softBlue font-bold text-ksi-navy dark:bg-white/15 dark:text-ksi-gold'
                      : 'text-ksi-charcoal hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <CountryFlag iso={opt.iso} />
                    <span>{opt.name}</span>
                  </span>
                  <span className="font-mono text-[11px] text-ksi-slate dark:text-slate-400">
                    {opt.dial}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

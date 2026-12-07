'use client';

import { useEffect, useState } from 'react';
import { fetchPublicConfig } from '@/lib/api';

const DEFAULT_ADMIN_WA = '6285772653454';
const WA_MESSAGE_TEMPLATE =
  'Rahayu, Nama Saya [             ] Saya Ingin Bertanya Mengenai Komunitas Serawung Indonesia';

interface HubungiAdminButtonProps {
  variant?: 'inline' | 'floating';
  className?: string;
}

/**
 * Tombol CTA WhatsApp Admin Serawung Roso dengan warna hijau menyala gradien,
 * nomor tujuan dinamis dari Google Sheets (Admin_Config: admin_whatsapp),
 * dan template pesan sapaan Rahayu.
 */
export function HubungiAdminButton({
  variant = 'inline',
  className = '',
}: HubungiAdminButtonProps) {
  const [adminWa, setAdminWa] = useState(DEFAULT_ADMIN_WA);

  useEffect(() => {
    let active = true;
    fetchPublicConfig().then((cfg) => {
      if (!active || !cfg.admin_whatsapp) return;
      const digits = cfg.admin_whatsapp.replace(/\D/g, '');
      if (digits) {
        setAdminWa(digits.startsWith('0') ? `62${digits.slice(1)}` : digits);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const waHref = `https://wa.me/${adminWa}?text=${encodeURIComponent(WA_MESSAGE_TEMPLATE)}`;

  if (variant === 'floating') {
    return (
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        title="Hubungi Admin Serawung Roso"
        aria-label="Hubungi Admin Serawung Roso via WhatsApp"
        className={`fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-[0_0_24px_rgba(37,211,102,0.55)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_32px_rgba(37,211,102,0.85)] active:scale-95 ${className}`}
      >
        <img
          src="https://www.svgrepo.com/show/303150/whatsapp-symbol-logo.svg"
          alt="Hubungi Admin Serawung Roso"
          className="h-14 w-14 object-contain drop-shadow-md"
        />
      </a>
    );
  }

  const baseStyles =
    'inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#25D366] via-[#1EBE5D] to-[#128C7E] font-heading font-bold text-white shadow-[0_0_24px_rgba(37,211,102,0.55)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(37,211,102,0.85)] hover:brightness-105 active:scale-[0.98]';

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noreferrer"
      aria-label="Hubungi Admin Serawung Roso via WhatsApp"
      className={`${baseStyles} px-5 py-3 text-sm ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5 shrink-0"
        aria-hidden="true"
      >
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5.016-4.375-5.172-4.578-.141-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.516-.156.172-.328.391-.469.531-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.141.703-.078.188-.219.813-.953 1.031-1.281.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z" />
      </svg>
      <span>Hubungi Admin Serawung Roso</span>
    </a>
  );
}

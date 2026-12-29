'use client';

import Swal from 'sweetalert2';

const KSI_CONFIRM_COLOR = '#0F4C81';
const KSI_DANGER_COLOR = '#E11D48';
const KSI_CANCEL_COLOR = '#64748B';

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: 'success',
    title,
    text,
    confirmButtonText: 'Oke',
    confirmButtonColor: KSI_CONFIRM_COLOR,
  });
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    icon: 'error',
    title,
    text,
    confirmButtonText: 'Mengerti',
    confirmButtonColor: KSI_CONFIRM_COLOR,
  });
}

export function swalWarning(title: string, text?: string) {
  return Swal.fire({
    icon: 'warning',
    title,
    text,
    confirmButtonText: 'Oke',
    confirmButtonColor: KSI_CONFIRM_COLOR,
  });
}

export function swalToast(
  icon: 'success' | 'error' | 'warning' | 'info',
  title: string
) {
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    showConfirmButton: false,
    timer: 3200,
    timerProgressBar: true,
  });
}

export async function swalConfirm(opts: {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}): Promise<boolean> {
  const res = await Swal.fire({
    icon: opts.danger ? 'warning' : 'question',
    title: opts.title,
    text: opts.text,
    showCancelButton: true,
    confirmButtonText: opts.confirmText || 'Ya, Lanjutkan',
    cancelButtonText: opts.cancelText || 'Batal',
    confirmButtonColor: opts.danger ? KSI_DANGER_COLOR : KSI_CONFIRM_COLOR,
    cancelButtonColor: KSI_CANCEL_COLOR,
    reverseButtons: true,
  });
  return Boolean(res.isConfirmed);
}

export function swalShowLoadingProgress(title: string, stepText: string, percent: number) {
  const safePct = Math.max(5, Math.min(100, Math.round(percent)));
  const html = `
    <div style="text-align:center;padding:8px 4px;">
      <p style="font-size:14px;font-weight:700;color:#0F4C81;margin:0 0 14px 0;">${stepText}</p>
      <div style="width:100%;height:14px;background:#E2E8F0;border-radius:999px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,0.12);">
        <div style="width:${safePct}%;height:100%;background:linear-gradient(90deg,#0F4C81,#10B981,#FFB61B);border-radius:999px;transition:width 0.35s ease;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12px;font-weight:700;color:#475569;">
        <span>Proses Anti-Skip</span>
        <span style="color:#0F4C81;">${safePct}%</span>
      </div>
      <p style="font-size:11px;color:#64748B;margin:12px 0 0 0;">Mohon tunggu sebentar, jangan tutup atau refresh halaman ini.</p>
    </div>
  `;

  if (Swal.isVisible()) {
    Swal.update({ title, html });
    return;
  }

  return Swal.fire({
    title,
    html,
    width: 520,
    padding: '1.75rem',
    backdrop: 'rgba(7, 26, 51, 0.78)',
    allowOutsideClick: false,
    allowEscapeKey: false,
    allowEnterKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
}

export function swalCloseLoading() {
  if (Swal.isVisible()) {
    Swal.close();
  }
}

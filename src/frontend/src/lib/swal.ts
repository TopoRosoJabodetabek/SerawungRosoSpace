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

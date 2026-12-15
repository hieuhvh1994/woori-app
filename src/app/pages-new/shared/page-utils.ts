import { DestroyRef, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

/**
 * Nút back: quay lại trang trước trong app; nếu mở thẳng (không có lịch sử) thì về fallback.
 * Gọi trong injection context (field initializer của component).
 */
export function injectBack(fallback = '/login'): () => void {
  const location = inject(Location);
  const router = inject(Router);
  return () => {
    if (window.history.length > 1) location.back();
    else router.navigateByUrl(fallback);
  };
}

/**
 * Đồng hồ đếm ngược (giây). Tự dừng khi component bị huỷ.
 * Gọi trong injection context.
 */
export function createCountdown(seconds: number) {
  const left = signal(seconds);
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    left.set(seconds);
    timer = setInterval(() => {
      const next = left() - 1;
      left.set(Math.max(0, next));
      if (next <= 0) stop();
    }, 1000);
  };

  inject(DestroyRef).onDestroy(stop);

  return {
    left,
    /** "mm:ss" */
    text: computed(() => {
      const s = left();
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }),
    expired: computed(() => left() === 0),
    start,
    stop,
  };
}

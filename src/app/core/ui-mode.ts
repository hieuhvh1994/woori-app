import { Injectable, inject, signal } from '@angular/core';
import { CanMatchFn } from '@angular/router';

export type UiMode = 'old' | 'new';

const LS_KEY = 'won_ui_mode';

/**
 * Chế độ giao diện cũ / mới, lưu trong localStorage để giữ qua các lần mở app.
 * Mặc định: giao diện cũ.
 */
@Injectable({ providedIn: 'root' })
export class UiModeService {
  readonly mode = signal<UiMode>(this.read());

  isNew(): boolean {
    return this.mode() === 'new';
  }

  set(mode: UiMode): void {
    this.mode.set(mode);
    try {
      localStorage.setItem(LS_KEY, mode);
    } catch {
      /* Safari private mode có thể chặn localStorage: chỉ giữ trong bộ nhớ */
    }
  }

  toggle(): void {
    this.set(this.isNew() ? 'old' : 'new');
  }

  private read(): UiMode {
    try {
      return localStorage.getItem(LS_KEY) === 'new' ? 'new' : 'old';
    } catch {
      return 'old';
    }
  }
}

/**
 * Dùng cho route của màn hình giao diện MỚI. Khai báo route mới NGAY TRƯỚC route cũ cùng path:
 *
 *   { path: 'login', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/login/login')... },
 *   { path: 'login', component: LoginComponent },
 *
 * - UI mới bật  -> khớp route mới.
 * - UI cũ       -> canMatch trả false, router thử route kế tiếp = màn cũ.
 * - Màn nào CHƯA có bản mới (không có route canMatch) -> luôn dùng màn cũ, kể cả khi bật UI mới.
 */
export const newUiOnly: CanMatchFn = () => inject(UiModeService).isNew();

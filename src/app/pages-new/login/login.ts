import {
  ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { UiModeService } from '../../core/ui-mode';
import { FavoritesService } from '../../core/favorites';

/** Màu nền trang (đỉnh gradient) -> dùng cho theme-color / vùng status bar */
const TOP_BG = '#e8f2fe';

/** Màn đăng nhập giao diện MỚI (route chỉ khớp khi bật UI mới, xem newUiOnly) */
@Component({
  selector: 'app-login-new',
  imports: [MatIconModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginNewComponent implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  private doc = inject(DOCUMENT);
  readonly uiMode = inject(UiModeService);

  get name(): string { return this.auth.username; }

  /** Dịch vụ ưa thích (cuộn ngang, 2 trang) */
  readonly services = inject(FavoritesService).favorites;
  readonly page = signal(0);
  readonly pages = [0, 1];

  // ----- Đăng nhập: Face ID trước, lỗi thì chuyển sang mật khẩu -----
  readonly busy = signal(false);
  readonly faceIdAvailable = signal(false);
  readonly faceIdRegistered = signal(false);
  /** Hộp thoại "Không nhận diện được khuôn mặt" */
  readonly faceFailOpen = signal(false);

  async ngOnInit(): Promise<void> {
    this.setThemeColor(TOP_BG);
    this.faceIdAvailable.set(await this.auth.isFaceIdAvailable());
    this.faceIdRegistered.set(this.auth.hasFaceIdRegistered());
  }

  ngOnDestroy(): void {
    this.setThemeColor('#f4f6fb');
  }

  /** Đổi giao diện cũ <-> mới rồi phát lại splash */
  toggleUi(): void {
    this.uiMode.toggle();
    this.router.navigateByUrl('/');
  }

  /** Cập nhật chấm phân trang khi cuộn ngang danh sách dịch vụ */
  onServicesScroll(el: HTMLElement): void {
    const max = el.scrollWidth - el.clientWidth;
    this.page.set(max > 0 && el.scrollLeft > max / 2 ? 1 : 0);
  }

  goRegister(): void { this.router.navigateByUrl('/register'); }
  goMobileOtp(): void {
    this.router.navigateByUrl('/mobile-otp');
  }

  /** Trang mở sau khi đăng nhập xong (vd. bấm "Tùy chỉnh" -> /favorites) */
  private next = '/home';

  goPassword(): void {
    this.faceFailOpen.set(false);
    this.router.navigate(['/login/password'], this.next === '/home' ? {} : { queryParams: { next: this.next } });
  }

  /**
   * Bấm "Đăng nhập":
   * - Thiết bị không hỗ trợ Face ID  -> vào thẳng màn nhập mật khẩu.
   * - Đã đăng ký Face ID             -> đăng nhập bằng Face ID.
   * - Chưa đăng ký                   -> đăng ký passkey (Safari hiện Face ID) rồi vào app.
   * - Face ID lỗi / bị huỷ           -> hộp thoại gợi ý dùng mật khẩu.
   * Gọi WebAuthn ngay trong sự kiện click (không await gì trước đó) vì Safari cần thao tác của người dùng.
   */
  async startLogin(next = '/home'): Promise<void> {
    if (this.busy()) return;
    this.next = next;
    if (!this.faceIdAvailable()) {
      this.goPassword();
      return;
    }

    this.busy.set(true);
    try {
      if (this.faceIdRegistered()) {
        await this.auth.loginWithFaceId();
      } else {
        await this.auth.setupFaceId();
        this.faceIdRegistered.set(true);
      }
      this.loading.show();
      setTimeout(() => {
        this.loading.hide();
        this.router.navigateByUrl(this.next);
      }, 800);
    } catch (e: unknown) {
      console.warn('Face ID thất bại', e);
      this.faceFailOpen.set(true);
    } finally {
      this.busy.set(false);
    }
  }

  private setThemeColor(color: string): void {
    let meta = this.doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = this.doc.createElement('meta');
      meta.name = 'theme-color';
      this.doc.head.appendChild(meta);
    }
    meta.content = color;
  }
}

import {
  ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { UiModeService } from '../../core/ui-mode';

interface QuickService {
  label: string;
  /** Ảnh icon có sẵn trong public/images, nếu không có thì dùng mat-icon */
  img?: string;
  icon?: string;
  color?: string;
}

/** Màu nền trang (đỉnh gradient) -> dùng cho theme-color / vùng status bar */
const TOP_BG = '#e8f2fe';

/** Màn đăng nhập giao diện MỚI (route chỉ khớp khi bật UI mới, xem newUiOnly) */
@Component({
  selector: 'app-login-new',
  imports: [FormsModule, MatIconModule],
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
  readonly services: QuickService[] = [
    { label: 'Chuyển tiền', img: 'images/Logo_Chuyen_tien.png' },
    { label: 'Tiết kiệm', img: 'images/Logo_Tiet_kiem.png' },
    { label: 'Vay', img: 'images/Logo_Vay.png' },
    { label: 'Rút tiền bằng WON', icon: 'local_atm', color: '#14b8a6' },
    { label: 'Lịch sử chuyển', img: 'images/Logo_Lich_Su_GIao_dich.png' },
    { label: 'Nạp điện thoại', img: 'images/Logo_Nap_tien_dien_thoai.png' },
    { label: 'Thanh toán hóa đơn', icon: 'receipt_long', color: '#f97316' },
    { label: 'Thẻ của tôi', img: 'images/Logo_The.png' },
  ];
  readonly page = signal(0);
  readonly pages = [0, 1];

  // ----- Bottom sheet đăng nhập -----
  readonly sheetOpen = signal(false);
  pw = '';
  readonly error = signal('');
  readonly busy = signal(false);
  readonly faceIdAvailable = signal(false);
  readonly faceIdRegistered = signal(false);
  readonly faceIdLabel = computed(() => (this.faceIdRegistered() ? 'Face ID' : 'Bật Face ID'));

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

  openSheet(): void {
    this.error.set('');
    this.sheetOpen.set(true);
  }

  closeSheet(): void {
    if (this.busy()) return;
    this.sheetOpen.set(false);
  }

  goRegister(): void { this.router.navigateByUrl('/register'); }
  goFindId(): void { this.router.navigateByUrl('/find-id'); }
  goForgotPassword(): void { this.router.navigateByUrl('/forgot-password'); }

  loginPassword(): void {
    this.error.set('');
    this.loading.show();
    setTimeout(() => {
      if (!this.auth.loginWithPassword(this.pw)) {
        this.loading.hide();
        this.error.set('Mật khẩu không đúng');
        return;
      }
      setTimeout(() => {
        this.loading.hide();
        this.router.navigateByUrl('/home');
      }, 300);
    }, 1500);
  }

  async loginFaceId(): Promise<void> {
    this.error.set('');
    this.busy.set(true);
    try {
      if (!this.faceIdRegistered()) {
        await this.auth.setupFaceId();
        this.faceIdRegistered.set(true);
      } else {
        await this.auth.loginWithFaceId();
      }
      this.loading.show();
      setTimeout(() => {
        this.loading.hide();
        this.router.navigateByUrl('/home');
      }, 800);
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : 'Đăng nhập Face ID thất bại');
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

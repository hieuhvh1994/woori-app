import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { MaintenanceService } from '../../core/maintenance';
import { injectBack } from '../shared/page-utils';

/** Số di động VN: 10 số, bắt đầu bằng 0 */
const PHONE_RE = /^0\d{9}$/;

/**
 * Đăng ký (giao diện mới) — bước 2: "Xác minh số điện thoại".
 * Demo: số = AuthService.registeredPhone -> "Dịch vụ đã được đăng ký"; số khác -> thông báo bảo trì.
 */
@Component({
  selector: 'app-register-phone',
  imports: [MatIconModule],
  templateUrl: './register-phone.html',
  styleUrls: ['./register-phone.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPhoneComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  private maintenance = inject(MaintenanceService);
  readonly back = injectBack('/register');

  readonly terms = [
    'Điều khoản và Điều kiện dịch vụ ngân hàng trực tuyến',
    'Điều khoản và Điều kiện về bảo vệ và xử lý dữ liệu cá nhân',
    'Điều khoản và Điều kiện tài khoản WON (WON Box)',
    'Điều khoản và Điều kiện về việc mở và sử dụng tài khoản thanh toán và tiền gửi có kỳ hạn',
  ];

  readonly phone = signal('');
  readonly checked = signal<boolean[]>(this.terms.map(() => false));
  readonly allChecked = computed(() => this.checked().every(Boolean));
  readonly canNext = computed(() => PHONE_RE.test(this.phone()) && this.allChecked());

  onPhone(el: HTMLInputElement): void {
    const digits = el.value.replace(/\D/g, '').slice(0, 10);
    el.value = digits;
    this.phone.set(digits);
  }

  /** Ô "Tôi đã đọc, hiểu và đồng ý…": bật/tắt tất cả */
  toggleAll(): void {
    const next = !this.allChecked();
    this.checked.set(this.terms.map(() => next));
  }

  toggle(i: number): void {
    this.checked.update(list => list.map((v, j) => (j === i ? !v : v)));
  }

  next(): void {
    if (!this.canNext()) return;
    if (this.phone() !== this.auth.registeredPhone) {
      this.maintenance.comingSoon();
      return;
    }
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      this.router.navigateByUrl('/register/exists');
    }, 1200);
  }
}

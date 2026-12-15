import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

const PHONE_RE = /^0\d{9}$/;

/**
 * Tìm ID theo số điện thoại (giao diện mới).
 * Demo: số = AuthService.registeredPhone -> sang màn nhập mã SMS; số khác -> "Số điện thoại chưa được đăng ký".
 */
@Component({
  selector: 'app-find-id-new',
  imports: [MatIconModule, NoticeDialogComponent],
  templateUrl: './find-id.html',
  styleUrls: ['./find-id.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FindIdNewComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  readonly back = injectBack('/login');

  readonly phone = signal('');
  readonly canSend = computed(() => PHONE_RE.test(this.phone()));
  readonly notFound = signal(false);
  /** Bảng "Tìm ID theo cách khác" */
  readonly sheetOpen = signal(false);

  onPhone(el: HTMLInputElement): void {
    const digits = el.value.replace(/\D/g, '').slice(0, 10);
    el.value = digits;
    this.phone.set(digits);
  }

  send(): void {
    if (!this.canSend()) return;
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      if (this.phone() === this.auth.registeredPhone) {
        this.router.navigate(['/verify/sms'], { queryParams: { for: 'id' } });
      } else {
        this.notFound.set(true);
      }
    }, 1000);
  }

  goAccount(): void {
    this.sheetOpen.set(false);
    this.router.navigateByUrl('/find-id/account');
  }

  goEmail(): void {
    this.sheetOpen.set(false);
    this.router.navigateByUrl('/find-id/email');
  }
}

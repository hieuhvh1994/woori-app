import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

/**
 * Tìm mật khẩu (giao diện mới): ID đăng nhập + số CCCD/Hộ chiếu.
 * Demo: ID = AuthService.loginId -> sang màn chọn cách xác thực; ID khác -> "Không tìm thấy thông tin".
 */
@Component({
  selector: 'app-forgot-password-new',
  imports: [MatIconModule, NoticeDialogComponent],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordNewComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  readonly back = injectBack('/login');

  readonly id = signal('');
  readonly idNumber = signal('');
  readonly canNext = computed(() => this.id().trim().length > 0 && this.idNumber().trim().length >= 6);
  readonly notFound = signal(false);

  next(): void {
    if (!this.canNext()) return;
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      if (this.id().trim() === this.auth.loginId) {
        this.router.navigate(['/verify'], { queryParams: { for: 'password' } });
      } else {
        this.notFound.set(true);
      }
    }, 1000);
  }
}

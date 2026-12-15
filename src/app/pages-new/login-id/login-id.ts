import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { injectBack } from '../shared/page-utils';

/** "Nhập ID và mật khẩu của bạn" — đăng nhập với ID khác (giao diện mới) */
@Component({
  selector: 'app-login-id',
  imports: [FormsModule, MatIconModule],
  templateUrl: './login-id.html',
  styleUrls: ['./login-id.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginIdComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  readonly back = injectBack('/login');

  readonly id = signal('');
  readonly pw = signal('');
  readonly error = signal('');
  readonly canSubmit = computed(() => !!this.id().trim() && !!this.pw());

  submit(): void {
    if (!this.canSubmit()) return;
    this.error.set('');
    this.loading.show();
    setTimeout(() => {
      // Demo: chỉ có 1 tài khoản, ID phải khớp AuthService.loginId
      const ok = this.id().trim() === this.auth.loginId && this.auth.loginWithPassword(this.pw());
      this.loading.hide();
      if (!ok) {
        this.auth.logout();
        this.error.set('ID hoặc mật khẩu không đúng. Vui lòng thử lại.');
        return;
      }
      this.router.navigateByUrl('/home');
    }, 1200);
  }

  goFindId(): void { this.router.navigateByUrl('/find-id'); }
  goFindPassword(): void { this.router.navigateByUrl('/forgot-password'); }
}

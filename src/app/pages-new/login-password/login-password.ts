import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { injectBack } from '../shared/page-utils';

/** "Nhập mật khẩu cho {ID}" — sau khi Face ID thất bại (giao diện mới) */
@Component({
  selector: 'app-login-password',
  imports: [FormsModule, MatIconModule],
  templateUrl: './login-password.html',
  styleUrls: ['./login-password.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPasswordComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  readonly back = injectBack('/login');

  readonly loginId = this.auth.loginId;
  /** Chỉ nhận đường dẫn nội bộ ("/..."), tránh chuyển hướng ra ngoài */
  private readonly next = safeNext(inject(ActivatedRoute).snapshot.queryParamMap.get('next'));
  readonly pw = signal('');
  readonly error = signal('');

  submit(): void {
    if (!this.pw()) return;
    this.error.set('');
    this.loading.show();
    setTimeout(() => {
      if (!this.auth.loginWithPassword(this.pw())) {
        this.loading.hide();
        this.error.set('Mật khẩu không đúng. Vui lòng thử lại.');
        return;
      }
      this.loading.hide();
      this.router.navigateByUrl(this.next);
    }, 1200);
  }

  goOtherId(): void { this.router.navigateByUrl('/login/id'); }
  goFindPassword(): void { this.router.navigateByUrl('/forgot-password'); }
}

function safeNext(v: string | null): string {
  return v && v.startsWith('/') && !v.startsWith('//') ? v : '/home';
}

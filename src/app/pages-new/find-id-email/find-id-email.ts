import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { LoadingService } from '../../core/loading';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Tìm ID theo email (giao diện mới).
 * Demo: email = AuthService.email -> sang màn xác thực email; email khác -> "Email chưa được đăng ký".
 */
@Component({
  selector: 'app-find-id-email',
  imports: [MatIconModule, NoticeDialogComponent],
  templateUrl: './find-id-email.html',
  styleUrls: ['./find-id-email.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FindIdEmailComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private loading = inject(LoadingService);
  readonly back = injectBack('/find-id');

  readonly email = signal('');
  readonly canSend = computed(() => EMAIL_RE.test(this.email().trim()));
  readonly notFound = signal(false);

  send(): void {
    if (!this.canSend()) return;
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      if (this.email().trim().toLowerCase() === this.auth.email.toLowerCase()) {
        this.router.navigate(['/verify/email'], { queryParams: { for: 'id' } });
      } else {
        this.notFound.set(true);
      }
    }, 1000);
  }
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { createCountdown, injectBack } from '../shared/page-utils';

const EMAIL_SECONDS = 5 * 60;

/**
 * "Xác thực qua Email" (giao diện mới).
 * Demo: chưa có backend gửi email thật -> chỉ đếm ngược; hết giờ hiện nút "Gửi lại email", bấm vào thì đếm lại.
 */
@Component({
  selector: 'app-verify-email',
  imports: [MatIconModule],
  templateUrl: './verify-email.html',
  styleUrls: ['./verify-email.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyEmailComponent {
  readonly email = inject(AuthService).email;
  readonly back = injectBack('/verify');
  readonly countdown = createCountdown(EMAIL_SECONDS);

  constructor() {
    this.countdown.start();
  }
}

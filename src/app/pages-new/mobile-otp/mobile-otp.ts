import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { createCountdown, injectBack } from '../shared/page-utils';

const OTP_SECONDS = 2 * 60;

/**
 * "Tạo Mobile OTP" (giao diện mới): hiện mã 6 số ngẫu nhiên và đếm ngược 2 phút.
 * Hết giờ -> bật nút "Tạo lại OTP"; bấm vào thì sinh mã mới và đếm lại.
 */
@Component({
  selector: 'app-mobile-otp-new',
  imports: [MatIconModule],
  templateUrl: './mobile-otp.html',
  styleUrls: ['./mobile-otp.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileOtpNewComponent {
  readonly back = injectBack('/login');
  readonly code = signal(randomOtp());
  readonly countdown = createCountdown(OTP_SECONDS);
  readonly copied = signal(false);
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.countdown.start();
  }

  regenerate(): void {
    if (!this.countdown.expired()) return;
    this.code.set(randomOtp());
    this.countdown.start();
  }

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.code());
    } catch {
      return;
    }
    this.copied.set(true);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(false), 1500);
  }
}

function randomOtp(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(buf[0] % 1_000_000).padStart(6, '0');
}

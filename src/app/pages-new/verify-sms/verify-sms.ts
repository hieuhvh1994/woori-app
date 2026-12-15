import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { createCountdown, injectBack } from '../shared/page-utils';

const OTP_LEN = 6;
const OTP_SECONDS = 3 * 60;

/**
 * "Xác thực qua SMS" (giao diện mới) — bản demo, không có backend:
 * - Nhập đủ 6 số -> luôn báo "Mã không đúng", xoá mã, đưa con trỏ về ô đầu.
 * - Hết thời gian -> ẩn đồng hồ, hiện nút "Gửi lại mã"; bấm vào thì đếm lại từ đầu.
 */
@Component({
  selector: 'app-verify-sms',
  imports: [MatIconModule],
  templateUrl: './verify-sms.html',
  styleUrls: ['./verify-sms.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifySmsComponent implements AfterViewInit {
  readonly back = injectBack('/verify');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('otpInput');

  readonly maskedPhone = inject(AuthService).maskedPhone;
  readonly code = signal('');
  readonly slots = Array.from({ length: OTP_LEN }, (_, i) => i);
  /** Ô đang nhập: có viền đậm + con trỏ nhấp nháy */
  readonly activeIndex = computed(() => Math.min(this.code().length, OTP_LEN - 1));
  readonly focused = signal(false);
  /** Vừa nhập đủ mã -> báo sai */
  readonly invalid = signal(false);

  readonly countdown = createCountdown(OTP_SECONDS);

  constructor() {
    this.countdown.start();
  }

  ngAfterViewInit(): void {
    this.focusInput();
  }

  onInput(el: HTMLInputElement): void {
    const digits = el.value.replace(/\D/g, '').slice(0, OTP_LEN);
    el.value = digits;
    this.code.set(digits);
    if (digits) this.invalid.set(false);
    if (digits.length === OTP_LEN) this.reject();
  }

  /** Demo: mọi mã đều sai -> báo lỗi, xoá mã để nhập lại */
  private reject(): void {
    this.invalid.set(true);
    this.code.set('');
    this.input().nativeElement.value = '';
    this.focusInput();
  }

  resend(): void {
    this.invalid.set(false);
    this.code.set('');
    this.input().nativeElement.value = '';
    this.countdown.start();
    this.focusInput();
  }

  focusInput(): void {
    const el = this.input().nativeElement;
    el.focus();
    // Sự kiện focus không phải lúc nào cũng bắn (vd. trang chưa active) -> tự đồng bộ trạng thái
    this.focused.set(document.activeElement === el);
  }
}

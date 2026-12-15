import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { LoadingService } from '../../core/loading';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

const PIN_LEN = 4;

/**
 * Tìm ID theo số tài khoản & mật khẩu tài khoản (giao diện mới).
 * Demo: bấm "Tìm ID" luôn báo "Không tìm thấy ID".
 */
@Component({
  selector: 'app-find-id-account',
  imports: [MatIconModule, NoticeDialogComponent],
  templateUrl: './find-id-account.html',
  styleUrls: ['./find-id-account.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FindIdAccountComponent {
  private loading = inject(LoadingService);
  readonly back = injectBack('/find-id');

  readonly account = signal('');
  readonly pin = signal('');
  readonly pinFocused = signal(false);
  readonly slots = Array.from({ length: PIN_LEN }, (_, i) => i);
  readonly canFind = computed(() => this.account().length >= 6 && this.pin().length === PIN_LEN);
  readonly notFound = signal(false);

  onAccount(el: HTMLInputElement): void {
    const digits = el.value.replace(/\D/g, '').slice(0, 20);
    el.value = digits;
    this.account.set(digits);
  }

  onPin(el: HTMLInputElement): void {
    const digits = el.value.replace(/\D/g, '').slice(0, PIN_LEN);
    el.value = digits;
    this.pin.set(digits);
  }

  find(): void {
    if (!this.canFind()) return;
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      this.notFound.set(true);
    }, 1000);
  }
}

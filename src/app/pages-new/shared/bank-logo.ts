import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { findBank } from '../../core/transfer-data';

/** Logo ngân hàng dạng hình tròn màu + chữ viết tắt (không dùng logo thật) */
@Component({
  selector: 'app-bank-logo',
  template: `<span class="bl" [style.background]="color()" [style.width.px]="size()" [style.height.px]="size()"
                   [style.font-size.px]="size() * fontScale()" aria-hidden="true">{{ short() }}</span>`,
  styles: [`
    :host{ display: inline-flex; flex: none; }
    .bl{ border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 800; letter-spacing: -.3px;
         font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BankLogoComponent {
  readonly code = input.required<string>();
  readonly size = input(44);
  readonly color = computed(() => findBank(this.code())?.color ?? '#94a3b8');
  /** Woori -> 'W'; mã dài 4 chữ thì thu nhỏ chữ cho vừa vòng tròn */
  readonly short = computed(() => (this.code() === 'WOORI' ? 'W' : this.code().slice(0, 4)));
  readonly fontScale = computed(() => ({ 1: 0.46, 2: 0.36, 3: 0.32 } as Record<number, number>)[this.short().length] ?? 0.26);
}

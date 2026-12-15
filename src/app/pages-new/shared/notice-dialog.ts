import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Hộp thoại thông báo đơn giản (giao diện mới): tiêu đề + nội dung + 1 nút.
 * Dùng: @if (notice()) { <app-notice-dialog [title]="..." [message]="..." (closed)="notice.set(null)" /> }
 */
@Component({
  selector: 'app-notice-dialog',
  template: `
    <div class="nd-backdrop" (click)="closed.emit()"></div>
    <div class="nd" role="alertdialog" aria-modal="true" aria-labelledby="ndTitle" aria-describedby="ndMsg">
      <h3 id="ndTitle">{{ title() }}</h3>
      @if (message()) {
        <p id="ndMsg">{{ message() }}</p>
      }
      <button type="button" (click)="closed.emit()">{{ button() }}</button>
    </div>
  `,
  styles: [`
    .nd-backdrop{ position: fixed; inset: 0; z-index: 1000; background: rgba(15, 23, 42, .45); animation: ndFade .2s ease-out; }
    .nd{
      position: fixed; z-index: 1001; left: 50%; top: 50%;
      transform: translate(-50%, -50%);
      width: min(calc(100% - 48px), 340px); box-sizing: border-box;
      background: #fff; border-radius: 20px; padding: 24px 16px 16px;
      box-shadow: 0 12px 32px rgba(0,0,0,.18);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      animation: ndPop .22s cubic-bezier(.22, 1, .36, 1);
    }
    h3{ margin: 0 0 12px; padding: 0 2px; font-size: 17px; font-weight: 700; color: #2b3240; }
    p{ margin: 0 0 22px; padding: 0 2px; font-size: 14px; line-height: 1.5; color: #6b7486; }
    h3:only-of-type:last-of-type{ margin-bottom: 22px; }
    button{
      appearance: none; display: block; width: 100%; height: 48px; border: 0; border-radius: 12px;
      background: #2f6ff0; color: #fff; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer;
    }
    @keyframes ndFade{ from{ opacity: 0; } }
    @keyframes ndPop{ from{ opacity: 0; transform: translate(-50%, -46%) scale(.96); } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticeDialogComponent {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly button = input('Xác nhận');
  readonly closed = output<void>();
}

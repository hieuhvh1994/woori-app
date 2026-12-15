import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { LoadingService } from '../../core/loading';
import { MaintenanceService } from '../../core/maintenance';
import { BANKS, Bank, TransferService } from '../../core/transfer-data';
import { BankLogoComponent } from '../shared/bank-logo';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

/**
 * Nhập thông tin chuyển khoản (giao diện mới): "Đến tài khoản" (ngân hàng + số TK) hoặc "Đến số thẻ".
 * Demo: số TK có trong danh bạ -> sang màn nhập số tiền; không có -> "Tài khoản không tồn tại".
 *       Chuyển đến số thẻ -> thông báo bảo trì.
 */
@Component({
  selector: 'app-transfer-manual',
  imports: [MatIconModule, BankLogoComponent, NoticeDialogComponent],
  templateUrl: './transfer-manual.html',
  styleUrls: ['./transfer-manual.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferManualComponent {
  private router = inject(Router);
  private svc = inject(TransferService);
  private loading = inject(LoadingService);
  private maintenance = inject(MaintenanceService);
  readonly back = injectBack('/transfer');

  readonly mode = signal<'account' | 'card'>('account');
  readonly bank = signal<Bank | null>(null);
  readonly accountNo = signal('');
  readonly cardNo = signal('');
  readonly notFound = signal(false);

  readonly sheetOpen = signal(false);
  readonly bankQuery = signal('');
  readonly banks = computed(() => {
    const q = this.bankQuery().trim().toLowerCase();
    return q ? BANKS.filter(b => b.name.toLowerCase().includes(q) || b.fullName.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)) : BANKS;
  });

  /** Số thẻ hiển thị theo nhóm 4 số */
  readonly cardDisplay = computed(() => this.cardNo().replace(/(\d{4})(?=\d)/g, '$1 '));

  readonly canNext = computed(() =>
    this.mode() === 'account' ? !!this.bank() && this.accountNo().length >= 6 : this.cardNo().length >= 16);

  onDigits(el: HTMLInputElement, max: number, target: 'account' | 'card'): void {
    const d = el.value.replace(/\D/g, '').slice(0, max);
    if (target === 'account') { this.accountNo.set(d); el.value = d; }
    else { this.cardNo.set(d); el.value = this.cardDisplay(); }
  }

  pickBank(b: Bank): void {
    this.bank.set(b);
    this.sheetOpen.set(false);
    this.bankQuery.set('');
  }

  next(): void {
    if (!this.canNext()) return;
    if (this.mode() === 'card') {
      this.maintenance.comingSoon();
      return;
    }
    this.loading.show();
    setTimeout(() => {
      this.loading.hide();
      const r = this.svc.lookup(this.bank()!.code, this.accountNo());
      if (!r) { this.notFound.set(true); return; }
      this.svc.draft.set(r);
      this.router.navigateByUrl('/transfer/amount');
    }, 1000);
  }

  soon(): void { this.maintenance.comingSoon(); }
}

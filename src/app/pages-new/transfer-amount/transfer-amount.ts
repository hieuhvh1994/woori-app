import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { MaintenanceService } from '../../core/maintenance';
import { Account, MockDataService } from '../../core/mock-data';
import { TransferService, findBank } from '../../core/transfer-data';
import { BankLogoComponent } from '../shared/bank-logo';
import { injectBack } from '../shared/page-utils';

const MAX_DIGITS = 12;

/**
 * Nhập số tiền (giao diện mới): tài khoản nguồn -> người nhận, bàn phím số riêng.
 * "Xác nhận" bật khi số tiền > 0 và không vượt số dư. Bước tiếp theo chưa có -> thông báo bảo trì.
 */
@Component({
  selector: 'app-transfer-amount',
  imports: [MatIconModule, DecimalPipe, BankLogoComponent],
  templateUrl: './transfer-amount.html',
  styleUrls: ['./transfer-amount.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferAmountComponent {
  private router = inject(Router);
  private maintenance = inject(MaintenanceService);
  readonly back = injectBack('/transfer');

  readonly recipient = inject(TransferService).draft();
  readonly bankFullName = this.recipient ? findBank(this.recipient.bankCode)?.fullName ?? '' : '';

  /** Tài khoản nguồn: chỉ tài khoản thanh toán (bỏ thẻ) */
  readonly sources: Account[] = inject(MockDataService).getAccounts().filter(a => a.label !== 'The');
  readonly source = signal<Account | undefined>(this.sources[0]);
  readonly sourceSheet = signal(false);

  readonly digits = signal('');
  readonly amount = computed(() => Number(this.digits() || 0));
  readonly overBalance = computed(() => this.amount() > (this.source()?.balance ?? 0));
  readonly canConfirm = computed(() => this.amount() > 0 && !this.overBalance());

  readonly quick = [50_000, 100_000, 200_000, 500_000];
  readonly keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'];

  constructor() {
    // Mở thẳng /transfer/amount khi chưa chọn người nhận -> quay về danh sách
    if (!this.recipient) queueMicrotask(() => this.router.navigateByUrl('/transfer'));
  }

  press(k: string): void {
    if (k === 'del') { this.digits.update(d => d.slice(0, -1)); return; }
    const next = (this.digits() + k).replace(/^0+/, '');
    if (next.length <= MAX_DIGITS) this.digits.set(next);
  }

  setQuick(v: number): void { this.digits.set(String(v)); }

  pickSource(a: Account): void {
    this.source.set(a);
    this.sourceSheet.set(false);
  }

  confirm(): void {
    if (this.canConfirm()) this.maintenance.comingSoon();
  }
}

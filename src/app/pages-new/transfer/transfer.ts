import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { MaintenanceService } from '../../core/maintenance';
import { Recipient, TransferService, findBank } from '../../core/transfer-data';
import { BankLogoComponent } from '../shared/bank-logo';
import { NoticeDialogComponent } from '../shared/notice-dialog';
import { injectBack } from '../shared/page-utils';

type Tab = 'recent' | 'saved' | 'contacts' | 'mine';

/** "Chuyển tiền đến" (giao diện mới): chọn người nhận hoặc nhập thông tin chuyển khoản */
@Component({
  selector: 'app-transfer-new',
  imports: [MatIconModule, BankLogoComponent, NoticeDialogComponent],
  templateUrl: './transfer.html',
  styleUrls: ['./transfer.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferNewComponent {
  private router = inject(Router);
  private maintenance = inject(MaintenanceService);
  readonly svc = inject(TransferService);
  readonly back = injectBack('/home');

  readonly tabs: { id: Tab; label: string }[] = [
    { id: 'recent', label: 'Gần đây' },
    { id: 'saved', label: 'Đã lưu' },
    { id: 'contacts', label: 'Liên hệ' },
    { id: 'mine', label: 'Tài khoản của tôi' },
  ];
  readonly tab = signal<Tab>('recent');
  readonly query = signal('');
  readonly contactsNotice = signal(false);

  readonly list = computed<Recipient[]>(() => {
    const src = this.tab() === 'saved' ? this.svc.saved() : this.tab() === 'mine' ? this.svc.mine : this.svc.recent;
    const q = this.query().trim().toLowerCase();
    if (!q) return src;
    return src.filter(r =>
      r.name.toLowerCase().includes(q) || r.accountNo.includes(q) || this.bankName(r).toLowerCase().includes(q));
  });

  bankName(r: Recipient): string { return findBank(r.bankCode)?.name ?? r.bankCode; }

  selectTab(t: Tab, el: HTMLElement): void {
    this.tab.set(t);
    el.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }

  choose(r: Recipient): void {
    this.svc.draft.set(r);
    this.router.navigateByUrl('/transfer/amount');
  }

  openManual(): void { this.router.navigateByUrl('/transfer/manual'); }
  openQr(): void { this.router.navigateByUrl('/qr-scan'); }
  soon(): void { this.maintenance.comingSoon(); }
}

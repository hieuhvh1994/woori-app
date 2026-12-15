import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { DOCUMENT, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { MaintenanceService } from '../../core/maintenance';
import { Account, MockDataService } from '../../core/mock-data';
import { FavoritesService, ServiceDef } from '../../core/favorites';

/** Màu nền đỉnh trang -> theme-color (vùng status bar) */
const TOP_BG = '#e3f0ff';

interface SpendChart {
  /** Đường chi tiêu luỹ kế tháng này (tới hôm nay) */
  curPath: string;
  /** Vùng chi tiêu luỹ kế cả tháng trước */
  prevArea: string;
  dot: { x: number; y: number };
}

const CHART_W = 150;
const CHART_H = 90;

/**
 * Trang chủ (giao diện mới) sau khi đăng nhập.
 * Mục nào chưa có màn mới -> dùng màn cũ hoặc thông báo bảo trì.
 */
@Component({
  selector: 'app-home-new',
  imports: [MatIconModule, DecimalPipe],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeNewComponent implements OnDestroy {
  private router = inject(Router);
  private data = inject(MockDataService);
  private maintenance = inject(MaintenanceService);
  private doc = inject(DOCUMENT);

  readonly username = inject(AuthService).username;
  readonly accounts: Account[] = this.data.getAccounts();
  readonly accIndex = signal(0);
  readonly balanceVisible = signal(true);
  readonly toast = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  /** 8 dịch vụ ưa thích (người dùng tự sắp xếp ở màn Tùy chỉnh) */
  readonly services = inject(FavoritesService).favorites;

  /** Bấm một dịch vụ: có màn (cũ) thì mở, chưa có thì báo bảo trì */
  openService(s: ServiceDef): void {
    switch (s.id) {
      case 'transfer': this.goTransfer(); break;
      case 'saving': this.goProduct('tietkiem'); break;
      case 'loan': this.goProduct('vay'); break;
      case 'card': this.goProduct('the'); break;
      case 'history': this.goHistory(); break;
      case 'topup': this.router.navigateByUrl('/topup'); break;
      case 'tingTing': this.router.navigateByUrl('/notifications'); break;
      default: this.soon();
    }
  }

  goCustomize(): void { this.router.navigateByUrl('/favorites'); }

  /** Điểm thưởng (demo) */
  readonly wPoint = 2240;
  readonly cardPoint = 0;

  // ---- Báo cáo chi tiêu: tháng này so với tháng trước, tính từ giao dịch ----
  private readonly now = new Date();
  readonly today = `${pad(this.now.getDate())}/${pad(this.now.getMonth() + 1)}/${this.now.getFullYear()}`;
  readonly curMonthLabel = `Tháng ${this.now.getMonth() + 1}`;
  readonly prevMonthLabel = `Tháng ${new Date(this.now.getFullYear(), this.now.getMonth() - 1, 1).getMonth() + 1}`;
  private readonly spend = this.buildSpend();
  readonly spentThisMonth = this.spend.curTotal;
  /** "--" khi tháng trước không có chi tiêu, ngược lại "tăng 12%" / "giảm 8%" */
  readonly compareText = computed(() => {
    const { curTotal, prevSameDay } = this.spend;
    if (prevSameDay === 0) return '--';
    const pct = Math.round(((curTotal - prevSameDay) / prevSameDay) * 100);
    return pct >= 0 ? `tăng ${pct}%` : `giảm ${-pct}%`;
  });
  readonly chart: SpendChart = this.spend.chart;

  constructor() {
    this.setThemeColor(TOP_BG);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.setThemeColor('#f4f6fb');
  }

  // ---- Thẻ tài khoản ----
  onAccScroll(el: HTMLElement): void {
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== this.accIndex()) this.accIndex.set(i);
  }

  async copyAccount(acc: Account): Promise<void> {
    try {
      await navigator.clipboard.writeText(acc.id);
      this.showToast('Đã sao chép số tài khoản');
    } catch { /* trình duyệt không cho phép -> bỏ qua */ }
  }

  openAccount(acc: Account): void {
    this.router.navigate(['/transactions', acc.id]);
  }

  goTransfer(): void {
    const id = this.accounts[0]?.id;
    if (id) this.router.navigateByUrl('/transfer');
  }

  goMyQr(): void { this.router.navigateByUrl('/my-qr'); }
  goNotifications(): void { this.router.navigateByUrl('/notifications'); }
  goHistory(): void { this.openAccount(this.accounts[0]); }
  goProduct(tab: string): void { this.router.navigate(['/products'], { queryParams: { tab } }); }
  soon(): void { this.maintenance.comingSoon(); }

  // ---- Thanh điều hướng dưới ----
  nav(target: 'products' | 'qr' | 'offers' | 'all'): void {
    if (target === 'products') this.router.navigateByUrl('/products');
    else if (target === 'qr') this.router.navigateByUrl('/qr-scan');
    else if (target === 'all') this.router.navigateByUrl('/services');
    else this.soon();
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2000);
  }

  private setThemeColor(color: string): void {
    const meta = this.doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = color;
  }

  private buildSpend() {
    const y = this.now.getFullYear();
    const m = this.now.getMonth();
    const today = this.now.getDate();
    const prev = new Date(y, m - 1, 1);
    const daysCur = new Date(y, m + 1, 0).getDate();
    const daysPrev = new Date(prev.getFullYear(), prev.getMonth() + 1, 0).getDate();

    const key = (yy: number, mm: number) => `${yy}-${pad(mm + 1)}`;
    const curKey = key(y, m);
    const prevKey = key(prev.getFullYear(), prev.getMonth());

    // Chi tiêu theo ngày (amount < 0 = tiền ra)
    const daily = (k: string, days: number) => {
      const arr = new Array<number>(days).fill(0);
      for (const t of this.data.getAllTransactions()) {
        if (t.amount < 0 && t.dateISO.startsWith(k)) {
          const d = Number(t.dateISO.slice(8, 10));
          if (d >= 1 && d <= days) arr[d - 1] += -t.amount;
        }
      }
      return arr;
    };
    const cumulative = (arr: number[]) => arr.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], []);

    const cur = cumulative(daily(curKey, daysCur)).slice(0, today);
    const prevCum = cumulative(daily(prevKey, daysPrev));
    const curTotal = cur.at(-1) ?? 0;
    const prevSameDay = prevCum[Math.min(today, daysPrev) - 1] ?? 0;
    const max = Math.max(curTotal, prevCum.at(-1) ?? 0, 1);

    // Toạ độ: trục x theo ngày trong tháng, trục y theo tỉ lệ chi tiêu (chừa 8px trên/dưới)
    const pt = (i: number, v: number, days: number) => ({
      x: (i / Math.max(days - 1, 1)) * CHART_W,
      y: CHART_H - 8 - (v / max) * (CHART_H - 16),
    });
    const line = (vals: number[], days: number) =>
      vals.map((v, i) => { const p = pt(i, v, days); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(' ');

    const prevLine = line(prevCum, daysPrev);
    const chart: SpendChart = {
      curPath: line(cur, daysCur),
      prevArea: `${prevLine} L${CHART_W} ${CHART_H} L0 ${CHART_H} Z`,
      dot: pt(cur.length - 1, curTotal, daysCur),
    };
    return { curTotal, prevSameDay, chart };
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';

import {
  FIXED_SERVICES, FavoritesService, PICK_COUNT, SERVICE_CATALOG, SERVICE_CATEGORIES, ServiceDef,
} from '../../core/favorites';
import { injectBack } from '../shared/page-utils';

/**
 * "Tùy chỉnh dịch vụ ưa thích" (giao diện mới, cần đăng nhập).
 * - 3 dịch vụ đầu cố định (mờ, không bỏ được).
 * - Chọn đúng 5 dịch vụ: bấm ✕ ở trên để bỏ, bấm dịch vụ ở dưới để thêm / bỏ.
 * - Nhấn giữ rồi kéo biểu tượng ở trên để đổi vị trí.
 * - "Lưu" chỉ bật khi đủ 5 dịch vụ và có thay đổi.
 */
@Component({
  selector: 'app-favorites',
  imports: [MatIconModule, CdkDropList, CdkDrag],
  templateUrl: './favorites.html',
  styleUrls: ['./favorites.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavoritesComponent {
  private favs = inject(FavoritesService);
  private router = inject(Router);
  readonly back = injectBack('/home');

  readonly pickCount = PICK_COUNT;
  readonly categories = SERVICE_CATEGORIES;
  readonly catalog = SERVICE_CATALOG;
  readonly fixed = FIXED_SERVICES;

  /** Bản nháp 5 dịch vụ tự chọn */
  readonly draft = signal<string[]>([...this.favs.picks()]);
  /** 8 ô phía trên: 3 cố định + bản nháp (+ ô trống nếu chưa đủ) */
  readonly top = computed<ServiceDef[]>(() => [...FIXED_SERVICES, ...this.draft()].map(id => SERVICE_CATALOG[id]));
  readonly emptySlots = computed(() => Array.from({ length: PICK_COUNT - this.draft().length }, (_, i) => i));
  readonly canSave = computed(() => {
    const d = this.draft();
    return d.length === PICK_COUNT && d.join() !== this.favs.picks().join();
  });

  readonly toast = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  isFixed(id: string): boolean { return FIXED_SERVICES.includes(id); }
  isPicked(id: string): boolean { return this.draft().includes(id); }

  remove(id: string): void {
    this.draft.update(d => d.filter(x => x !== id));
  }

  toggle(id: string): void {
    if (this.isFixed(id)) return;
    if (this.isPicked(id)) {
      this.remove(id);
    } else if (this.draft().length >= PICK_COUNT) {
      this.showToast(`Chỉ chọn được ${PICK_COUNT} dịch vụ. Hãy bỏ bớt một dịch vụ trước.`);
    } else {
      this.draft.update(d => [...d, id]);
    }
  }

  /** Không cho thả vào 3 vị trí cố định đầu tiên */
  readonly sortPredicate = (index: number) => index >= FIXED_SERVICES.length;

  drop(e: CdkDragDrop<ServiceDef[]>): void {
    const all = this.top().map(s => s.id);
    moveItemInArray(all, e.previousIndex, Math.max(e.currentIndex, FIXED_SERVICES.length));
    this.draft.set(all.slice(FIXED_SERVICES.length));
  }

  save(): void {
    if (!this.canSave()) return;
    this.favs.save(this.draft());
    this.router.navigateByUrl('/home');
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2200);
  }
}

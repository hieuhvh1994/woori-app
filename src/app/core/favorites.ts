import { Injectable, computed, signal } from '@angular/core';

/** Một dịch vụ có thể ghim vào "Dịch vụ ưa thích" */
export interface ServiceDef {
  id: string;
  label: string;
  /** Ảnh trong public/images (ưu tiên hơn icon) */
  image?: string;
  /** Material icon khi không có ảnh */
  icon?: string;
  color?: string;
}

export interface ServiceCategory {
  title: string;
  ids: string[];
}

/** Toàn bộ dịch vụ có thể chọn */
export const SERVICE_CATALOG: Record<string, ServiceDef> = {
  transfer:      { id: 'transfer', label: 'Chuyển tiền', image: 'images/Logo_Chuyen_tien.png' },
  saving:        { id: 'saving', label: 'Tiết kiệm', image: 'images/Logo_Tiet_kiem.png' },
  loan:          { id: 'loan', label: 'Vay', image: 'images/Logo_Vay.png' },
  withdraw:      { id: 'withdraw', label: 'Rút tiền bằng WON app', icon: 'local_atm', color: '#14b8a6' },
  history:       { id: 'history', label: 'Lịch sử chuyển tiền', image: 'images/Logo_Lich_Su_GIao_dich.png' },
  splitBill:     { id: 'splitBill', label: 'Chia bill', icon: 'call_split', color: '#0ea5b7' },
  savedAccounts: { id: 'savedAccounts', label: 'Tài khoản đã lưu', icon: 'contact_page', color: '#f97316' },
  giftQr:        { id: 'giftQr', label: 'Gift QR', icon: 'redeem', color: '#ec4899' },
  autoTransfer:  { id: 'autoTransfer', label: 'Chuyển tiền tự động', icon: 'event_available', color: '#6366f1' },
  scheduled:     { id: 'scheduled', label: 'Quản lý chuyển tiền đặt lịch', icon: 'manage_history', color: '#3b82f6' },
  card:          { id: 'card', label: 'Thẻ của tôi', image: 'images/Logo_The.png' },
  topup:         { id: 'topup', label: 'Nạp điện thoại', image: 'images/Logo_Nap_tien_dien_thoai.png' },
  bill:          { id: 'bill', label: 'Thanh toán hóa đơn', icon: 'receipt_long', color: '#f97316' },
  tingTing:      { id: 'tingTing', label: 'Woori Ting Ting', image: 'images/Logo_Woori_Ting_ting.png' },
  vietlott:      { id: 'vietlott', label: 'Vietlott SMS', image: 'images/Logo_Vietlott.png' },
};

/** Nhóm hiển thị ở màn Tùy chỉnh */
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { title: 'Ngân hàng', ids: ['transfer', 'withdraw', 'history', 'splitBill', 'savedAccounts', 'giftQr', 'autoTransfer', 'scheduled'] },
  { title: 'Sản phẩm', ids: ['saving', 'loan', 'card'] },
  { title: 'Thanh toán', ids: ['topup', 'bill', 'tingTing', 'vietlott'] },
];

/** Luôn nằm đầu danh sách, không bỏ được */
export const FIXED_SERVICES = ['transfer', 'saving', 'loan'];
/** Số dịch vụ người dùng tự chọn */
export const PICK_COUNT = 5;

const DEFAULT_PICKS = ['withdraw', 'history', 'topup', 'bill', 'card'];
const LS_KEY = 'won_favorites';

/** Danh sách "Dịch vụ ưa thích" (3 cố định + 5 tự chọn), lưu trong localStorage */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  /** 5 dịch vụ tự chọn, theo thứ tự hiển thị */
  readonly picks = signal<string[]>(this.load());

  /** 8 dịch vụ hiển thị trên trang chủ / đăng nhập */
  readonly favorites = computed(() => [...FIXED_SERVICES, ...this.picks()].map(id => SERVICE_CATALOG[id]));

  save(picks: string[]): void {
    this.picks.set([...picks]);
    try { localStorage.setItem(LS_KEY, JSON.stringify(picks)); } catch { /* bỏ qua */ }
  }

  private load(): string[] {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) ?? 'null');
      if (
        Array.isArray(raw) && raw.length === PICK_COUNT &&
        raw.every(id => typeof id === 'string' && SERVICE_CATALOG[id] && !FIXED_SERVICES.includes(id)) &&
        new Set(raw).size === raw.length
      ) {
        return raw;
      }
    } catch { /* dữ liệu hỏng -> dùng mặc định */ }
    return [...DEFAULT_PICKS];
  }
}

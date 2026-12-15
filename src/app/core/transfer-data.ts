import { Injectable, computed, inject, signal } from '@angular/core';

import { AuthService } from './auth';

/** Ngân hàng nhận (logo vẽ bằng màu + chữ viết tắt, không dùng logo thật) */
export interface Bank {
  code: string;
  name: string;
  fullName: string;
  color: string;
}

/** Người nhận trong danh sách "Gần đây" */
export interface Recipient {
  name: string;
  accountNo: string;
  bankCode: string;
}

export const BANKS: Bank[] = [
  { code: 'WOORI', name: 'Woori Bank', fullName: 'NH TNHH MTV Woori Viet Nam', color: '#0067ac' },
  { code: 'VCB', name: 'Vietcombank (VCB)', fullName: 'NH TMCP Ngoai Thuong Viet Nam', color: '#1a8f3c' },
  { code: 'TCB', name: 'Techcombank (TCB)', fullName: 'NH TMCP Ky Thuong Viet Nam', color: '#e3262e' },
  { code: 'CTG', name: 'VietinBank', fullName: 'NH TMCP Cong Thuong Viet Nam', color: '#0b4ea2' },
  { code: 'BIDV', name: 'BIDV', fullName: 'NH TMCP Dau tu va Phat trien Viet Nam', color: '#157a7a' },
  { code: 'MBB', name: 'MB Bank', fullName: 'NH TMCP Quan Doi', color: '#1e3a8a' },
  { code: 'AGR', name: 'Agribank', fullName: 'NH Nong nghiep va Phat trien Nong thon Viet Nam', color: '#a5312c' },
  { code: 'VPB', name: 'VPBank', fullName: 'NH TMCP Viet Nam Thinh Vuong', color: '#14843f' },
  { code: 'ACB', name: 'ACB', fullName: 'NH TMCP A Chau', color: '#1b4aa0' },
  { code: 'TPB', name: 'TPBank', fullName: 'NH TMCP Tien Phong', color: '#6b2c91' },
  { code: 'STB', name: 'Sacombank (STB)', fullName: 'NH TMCP Sai Gon Thuong Tin', color: '#0a5bb5' },
  { code: 'HDB', name: 'HDBank', fullName: 'NH TMCP Phat trien TP Ho Chi Minh', color: '#e4002b' },
  { code: 'VIB', name: 'VIB', fullName: 'NH TMCP Quoc te Viet Nam', color: '#f39c12' },
  { code: 'OCB', name: 'OCB', fullName: 'NH TMCP Phuong Dong', color: '#ff7f00' },
  { code: 'BVB', name: 'BVBank', fullName: 'NH TMCP Ban Viet', color: '#00539b' },
];

export function findBank(code: string): Bank | undefined {
  return BANKS.find(b => b.code === code);
}

/**
 * Dữ liệu DEMO (tên và số tài khoản hư cấu).
 * Không đưa tên / số tài khoản thật của người khác vào đây.
 */
const OTHERS: Recipient[] = [
  { name: 'NGUYEN VAN AN', accountNo: '1020000000001', bankCode: 'VCB' },
  { name: 'TRAN THI BICH', accountNo: '31410000123456', bankCode: 'BIDV' },
  { name: 'LE MINH CHAU', accountNo: '19030000000002', bankCode: 'TCB' },
  { name: 'CONG TY TNHH DEMO', accountNo: '0800000000003', bankCode: 'MBB' },
  { name: 'PHAM QUOC BAO', accountNo: '101000000004', bankCode: 'CTG' },
];
/** Tài khoản của chính người dùng ở ngân hàng khác (số hư cấu) */
const MINE: Omit<Recipient, 'name'>[] = [
  { accountNo: '0180000000005', bankCode: 'VCB' },
  { accountNo: '19030000000006', bankCode: 'TCB' },
  { accountNo: '101000000007', bankCode: 'CTG' },
];

const LS_SAVED = 'won_saved_recipients';

/** Danh bạ người nhận + bản nháp giao dịch đang chuyển (giữ trong bộ nhớ, không đưa lên URL) */
@Injectable({ providedIn: 'root' })
export class TransferService {
  private readonly username = inject(AuthService).username;

  readonly mine: Recipient[] = MINE.map(m => ({ ...m, name: this.username }));
  /** "Gần đây": xen kẽ người khác và tài khoản của mình */
  readonly recent: Recipient[] = [OTHERS[0], this.mine[0], this.mine[1], OTHERS[1], this.mine[2], OTHERS[2], OTHERS[3], OTHERS[4]];

  private readonly savedKeys = signal<string[]>(this.loadSaved());
  readonly saved = computed(() => this.recent.filter(r => this.savedKeys().includes(key(r))));

  /** Người nhận đã chọn cho màn nhập số tiền */
  readonly draft = signal<Recipient | null>(null);

  isSaved(r: Recipient): boolean {
    return this.savedKeys().includes(key(r));
  }

  toggleSaved(r: Recipient): void {
    const k = key(r);
    this.savedKeys.update(list => (list.includes(k) ? list.filter(x => x !== k) : [...list, k]));
    try { localStorage.setItem(LS_SAVED, JSON.stringify(this.savedKeys())); } catch { /* bỏ qua */ }
  }

  /** Tra cứu chủ tài khoản (demo: chỉ biết các tài khoản trong danh bạ) */
  lookup(bankCode: string, accountNo: string): Recipient | undefined {
    return [...this.recent].find(r => r.bankCode === bankCode && r.accountNo === accountNo);
  }

  private loadSaved(): string[] {
    try {
      const v = JSON.parse(localStorage.getItem(LS_SAVED) ?? '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
}

function key(r: Recipient): string {
  return `${r.bankCode}:${r.accountNo}`;
}

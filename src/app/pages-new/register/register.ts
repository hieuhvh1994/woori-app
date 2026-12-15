import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { injectBack } from '../shared/page-utils';

/** Đăng ký (giao diện mới) — bước 1: "Chọn phương thức định danh" */
@Component({
  selector: 'app-register-new',
  imports: [MatIconModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterNewComponent {
  private router = inject(Router);
  readonly back = injectBack('/login');

  chooseChip(): void {
    this.router.navigateByUrl('/register/phone');
  }
}

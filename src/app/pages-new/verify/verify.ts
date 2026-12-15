import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth';
import { injectBack } from '../shared/page-utils';

/** Mục đích xác thực, truyền qua query ?for=id|password */
export type VerifyPurpose = 'id' | 'password';

export function readPurpose(route: ActivatedRoute): VerifyPurpose {
  return route.snapshot.queryParamMap.get('for') === 'id' ? 'id' : 'password';
}

/** "Xác thực tài khoản": chọn SMS hoặc Email (giao diện mới) */
@Component({
  selector: 'app-verify',
  imports: [MatIconModule],
  templateUrl: './verify.html',
  styleUrls: ['./verify.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private purpose = readPurpose(inject(ActivatedRoute));
  readonly back = injectBack('/login/password');

  readonly phone = this.auth.phone;
  readonly email = this.auth.email;

  go(method: 'sms' | 'email'): void {
    this.router.navigate(['/verify', method], { queryParams: { for: this.purpose } });
  }
}

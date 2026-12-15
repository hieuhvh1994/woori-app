import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/** Đăng ký (giao diện mới) — "Dịch vụ đã được đăng ký" */
@Component({
  selector: 'app-register-exists',
  imports: [MatIconModule],
  templateUrl: './register-exists.html',
  styleUrls: ['./register-exists.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterExistsComponent {
  private router = inject(Router);

  goLogin(): void { this.router.navigateByUrl('/login', { replaceUrl: true }); }
  goFindId(): void { this.router.navigateByUrl('/find-id'); }
}

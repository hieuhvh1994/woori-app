import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth';

/** Đợi hết animation công tắc + chữ WON (~1.75s) rồi giữ thêm một chút */
const SPLASH_MS = 2400;

/** Splash giao diện MỚI (route chỉ khớp khi bật UI mới, xem newUiOnly) */
@Component({
  selector: 'app-splash-new',
  templateUrl: './splash.html',
  styleUrls: ['./splash.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SplashNewComponent implements OnInit {
  private router = inject(Router);
  private auth = inject(AuthService);

  ngOnInit(): void {
    // Xoá session cũ: mỗi lần mở app phải đăng nhập lại
    this.auth.logout();
    setTimeout(() => {
      this.router.navigateByUrl('/login');
    }, SPLASH_MS);
  }
}

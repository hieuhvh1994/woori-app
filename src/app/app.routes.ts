import { Routes } from '@angular/router';
import { SplashComponent } from './pages/splash/splash';
import { LoginComponent } from './pages/login/login';
import { HomeComponent } from './pages/home/home';
import { TransactionsComponent } from './pages/transactions/transactions';
import { ProfileComponent } from './pages/profile/profile';
import { authGuard } from './core/auth-guard';
import { newUiOnly } from './core/ui-mode';
import { SplashNewComponent } from './pages-new/splash/splash';

/*
 * GIAO DIỆN MỚI / CŨ
 * Màn hình mới nằm trong pages-new/, route có canMatch: [newUiOnly] và đặt NGAY TRƯỚC route cũ cùng path.
 * Khi bật UI mới mà màn nào chưa có bản mới -> không có route newUiOnly -> router tự dùng màn cũ.
 */
export const routes: Routes = [
  // ---- Giao diện mới (chỉ khớp khi bật UI mới) ----
  { path: '', pathMatch: 'full', canMatch: [newUiOnly], component: SplashNewComponent },
  { path: 'login', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/login/login').then(m => m.LoginNewComponent) },
  // Các màn chỉ có ở giao diện mới (UI cũ không có -> '**' đưa về splash)
  { path: 'login/password', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/login-password/login-password').then(m => m.LoginPasswordComponent) },
  { path: 'login/id', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/login-id/login-id').then(m => m.LoginIdComponent) },
  { path: 'verify', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/verify/verify').then(m => m.VerifyComponent) },
  { path: 'verify/sms', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/verify-sms/verify-sms').then(m => m.VerifySmsComponent) },
  { path: 'verify/email', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/verify-email/verify-email').then(m => m.VerifyEmailComponent) },
  { path: 'register', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/register/register').then(m => m.RegisterNewComponent) },
  { path: 'register/phone', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/register-phone/register-phone').then(m => m.RegisterPhoneComponent) },
  { path: 'register/exists', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/register-exists/register-exists').then(m => m.RegisterExistsComponent) },
  { path: 'find-id', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/find-id/find-id').then(m => m.FindIdNewComponent) },
  { path: 'find-id/email', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/find-id-email/find-id-email').then(m => m.FindIdEmailComponent) },
  { path: 'find-id/account', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/find-id-account/find-id-account').then(m => m.FindIdAccountComponent) },
  { path: 'forgot-password', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/forgot-password/forgot-password').then(m => m.ForgotPasswordNewComponent) },
  { path: 'mobile-otp', canMatch: [newUiOnly], loadComponent: () => import('./pages-new/mobile-otp/mobile-otp').then(m => m.MobileOtpNewComponent) },
  { path: 'transfer', canMatch: [newUiOnly], canActivate: [authGuard], loadComponent: () => import('./pages-new/transfer/transfer').then(m => m.TransferNewComponent) },
  { path: 'transfer/manual', canMatch: [newUiOnly], canActivate: [authGuard], loadComponent: () => import('./pages-new/transfer-manual/transfer-manual').then(m => m.TransferManualComponent) },
  { path: 'transfer/amount', canMatch: [newUiOnly], canActivate: [authGuard], loadComponent: () => import('./pages-new/transfer-amount/transfer-amount').then(m => m.TransferAmountComponent) },
  { path: 'favorites', canMatch: [newUiOnly], canActivate: [authGuard], loadComponent: () => import('./pages-new/favorites/favorites').then(m => m.FavoritesComponent) },
  { path: 'home', canMatch: [newUiOnly], canActivate: [authGuard], loadComponent: () => import('./pages-new/home/home').then(m => m.HomeNewComponent) },

  // ---- Giao diện cũ (mặc định / dự phòng) ----
  { path: '', component: SplashComponent },
  { path: 'login', component: LoginComponent },
  { path: 'find-id', loadComponent: () => import('./pages/find-id/find-id').then(m => m.FindIdComponent) },
  { path: 'forgot-password', loadComponent: () => import('./pages/forgot-password/forgot-password').then(m => m.ForgotPasswordComponent) },
  { path: 'register', loadComponent: () => import('./pages/register/register').then(m => m.RegisterComponent) },
  { path: 'mobile-otp', loadComponent: () => import('./pages/mobile-otp/mobile-otp').then(m => m.MobileOtpComponent) },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'products', loadComponent: () => import('./pages/products/products').then(m => m.ProductsComponent), canActivate: [authGuard] },
  { path: 'calculator', loadComponent: () => import('./pages/calculator/calculator').then(m => m.CalculatorComponent), canActivate: [authGuard] },
  { path: 'notifications', loadComponent: () => import('./pages/notifications/notifications').then(m => m.NotificationsComponent), canActivate: [authGuard] },
  { path: 'services', loadComponent: () => import('./pages/services/services').then(m => m.ServicesComponent), canActivate: [authGuard] },
  { path: 'topup', loadComponent: () => import('./pages/topup/topup').then(m => m.TopupComponent), canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'transactions/:accountId', component: TransactionsComponent, canActivate: [authGuard] },
  { path: 'transactions/:accountId/detail/:txnId', loadComponent: () => import('./pages/transaction-detail/transaction-detail').then(m => m.TransactionDetailComponent), canActivate: [authGuard] },
  { path: 'transactions/:accountId/transfer', loadComponent: () => import('./pages/transfer/transfer').then(m => m.TransferComponent), canActivate: [authGuard] },
  { path: 'qr-scan', loadComponent: () => import('./pages/qr-scan/qr-scan').then(m => m.QrScanComponent), canActivate: [authGuard] },
  { path: 'my-qr', loadComponent: () => import('./pages/my-qr/my-qr').then(m => m.MyQrComponent), canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];

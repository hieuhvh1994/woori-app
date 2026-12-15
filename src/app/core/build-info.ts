/**
 * Mã phiên bản hiển thị ở màn splash.
 *
 * KHÔNG sửa tay: workflow deploy (.github/workflows/deploy.yml) ghi đè dòng dưới
 * trước khi build, theo dạng YYYYMMDD_N (giờ Việt Nam, N tăng dần trong cùng ngày).
 * Chạy local (ng serve) sẽ hiện 'dev'.
 */
export const BUILD_VERSION = 'dev';

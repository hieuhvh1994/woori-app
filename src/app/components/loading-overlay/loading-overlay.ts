import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LoadingService } from '../../core/loading';
import { UiModeService } from '../../core/ui-mode';

@Component({
  selector: 'app-loading-overlay',
  imports: [MatProgressSpinnerModule],
  template: `
    @if (loadingService.isLoading()) {
      @if (uiMode.isNew()) {
        <!-- Giao diện mới: 2 cung xanh (nhạt trên-phải, đậm dưới-trái) xoay tròn -->
        <div class="loading-overlay new" role="progressbar" aria-label="Đang tải">
          <svg class="won-spinner" viewBox="0 0 48 48" aria-hidden="true">
            <defs>
              <linearGradient id="wonArcLight" gradientUnits="userSpaceOnUse" x1="27" y1="6" x2="42" y2="26">
                <stop offset="0" stop-color="#c4f1fb" />
                <stop offset="1" stop-color="#3cc8ee" />
              </linearGradient>
              <linearGradient id="wonArcDark" gradientUnits="userSpaceOnUse" x1="6" y1="21" x2="19" y2="41">
                <stop offset="0" stop-color="#1d3fa8" />
                <stop offset="1" stop-color="#1d3fa8" stop-opacity="0.08" />
              </linearGradient>
            </defs>
            <path d="M27.13 6.27 A18 18 0 0 1 41.93 25.57" stroke="url(#wonArcLight)" />
            <path d="M6.27 20.87 A18 18 0 0 0 19.34 41.39" stroke="url(#wonArcDark)" />
          </svg>
        </div>
      } @else {
        <div class="loading-overlay">
          <div class="spinner-container">
            <mat-spinner diameter="60"></mat-spinner>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.2s ease-in;
    }

    .spinner-container {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      animation: scaleIn 0.3s ease-out;
    }

    /* ----- Giao diện mới ----- */
    .loading-overlay.new {
      background: rgba(255, 255, 255, 0.72);
    }

    .won-spinner {
      width: 56px;
      height: 56px;
      animation: wonSpin 0.9s linear infinite;
    }

    .won-spinner path {
      fill: none;
      stroke-width: 5;
      stroke-linecap: round;
    }

    @keyframes wonSpin {
      to { transform: rotate(360deg); }
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @keyframes scaleIn {
      from {
        transform: scale(0.8);
        opacity: 0;
      }
      to {
        transform: scale(1);
        opacity: 1;
      }
    }

    ::ng-deep .loading-overlay mat-spinner circle {
      stroke: #5a8cf6;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingOverlayComponent {
  loadingService = inject(LoadingService);
  readonly uiMode = inject(UiModeService);
}

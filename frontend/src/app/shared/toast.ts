import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-container" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <button
          type="button"
          class="toast-item"
          [class.toast-exito]="toast.tipo === 'exito'"
          [class.toast-error]="toast.tipo === 'error'"
          [class.toast-info]="toast.tipo === 'info'"
          (click)="toastService.cerrar(toast.id)"
        >
          {{ toast.mensaje }}
        </button>
      }
    </div>
  `,
})
export class Toast {
  readonly toastService = inject(ToastService);
}

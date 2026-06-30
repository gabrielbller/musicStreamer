import { Component } from '@angular/core';
import { ToastService } from '../core/toast.service';

/** Container que renderiza as notificações (toasts) no canto da tela. */
@Component({
  selector: 'app-toast-host',
  standalone: true,
  template: `
    <div class="toast-host">
      @for (t of toasts.toasts(); track t.id) {
        <div class="toast" [class.success]="t.kind === 'success'"
             [class.error]="t.kind === 'error'" [class.info]="t.kind === 'info'"
             (click)="toasts.dismiss(t.id)">
          <span class="dot"></span>
          <span class="msg">{{ t.text }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-host {
      position: fixed; top: 18px; right: 18px; z-index: 1000;
      display: flex; flex-direction: column; gap: 10px; max-width: 340px;
    }
    .toast {
      display: flex; align-items: center; gap: 10px; cursor: pointer;
      background: #2a2f3a; color: #f3f5f7; border: 1px solid #3a4150;
      border-left-width: 4px; border-radius: 10px; padding: 12px 14px;
      box-shadow: 0 10px 30px rgba(0,0,0,.45); animation: slideIn .25s ease;
      font-size: .9rem;
    }
    .toast .dot { width: 9px; height: 9px; border-radius: 50%; flex: none; }
    .toast.success { border-left-color: #1db954; } .toast.success .dot { background: #1db954; }
    .toast.error { border-left-color: #e0556b; } .toast.error .dot { background: #e0556b; }
    .toast.info { border-left-color: #3b82f6; } .toast.info .dot { background: #3b82f6; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: none; } }
  `]
})
export class ToastHostComponent {
  constructor(public toasts: ToastService) {}
}

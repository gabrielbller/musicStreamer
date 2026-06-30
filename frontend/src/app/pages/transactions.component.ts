import { Component, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../services/transaction.service';
import { ToastService } from '../core/toast.service';
import { Transaction } from '../core/models';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe],
  template: `
    <h1>Pagamentos</h1>
    <p class="muted">Autorize uma cobrança. Ao aprovar, o comerciante e você (titular) são notificados.</p>

    <div class="panel pay">
      <h2 style="margin-top:0">Autorizar transação</h2>
      <div class="form">
        <div class="field">
          <label>Comerciante</label>
          <input class="input" [(ngModel)]="merchant" placeholder="Ex.: Music Streamer" />
        </div>
        <div class="field">
          <label>Valor (R$)</label>
          <input class="input" type="number" [(ngModel)]="amount" min="0" step="0.01" />
        </div>
        <button class="btn btn-primary" (click)="authorize()" [disabled]="loading || !merchant.trim() || amount <= 0">
          {{ loading ? 'Processando…' : 'Autorizar' }}
        </button>
      </div>
    </div>

    <div class="section" style="margin-top:22px">
      <div class="section-head"><h2>Histórico</h2></div>
      @if (!transactions.length) { <p class="muted">Nenhuma transação ainda.</p> }
      @if (transactions.length) {
        <div class="panel">
          @for (t of transactions; track t.id) {
            <div class="tx-row">
              <div class="tx-icon" [class.ok]="t.status === 'Authorized'" [class.no]="t.status === 'Declined'">
                {{ t.status === 'Authorized' ? '✓' : '✕' }}
              </div>
              <div style="flex:1; min-width:0">
                <div class="s-title" style="font-weight:600">{{ t.merchant }}</div>
                <div class="s-sub muted" style="font-size:.8rem">
                  {{ t.occurredAt | date:'dd/MM/yyyy HH:mm' }}
                  @if (t.authorizationCode) { · cód. {{ t.authorizationCode }} }
                  @if (t.declineReason) { · {{ t.declineReason }} }
                </div>
              </div>
              <div class="tx-amount">R$ {{ t.amount | number:'1.2-2' }}</div>
              <span class="pill" [class.green]="t.status==='Authorized'" [class.red]="t.status==='Declined'">
                {{ t.status === 'Authorized' ? 'Autorizada' : 'Negada' }}
              </span>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .pay .form { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: end; }
    .pay .form .btn { height: 42px; }
    .field { margin: 0; }
    .tx-row { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 8px; }
    .tx-row:hover { background: var(--panel-2); }
    .tx-icon { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; flex: none; }
    .tx-icon.ok { background: rgba(29,185,84,.16); color: var(--accent); }
    .tx-icon.no { background: rgba(224,85,107,.16); color: var(--danger); }
    .tx-amount { font-weight: 700; }
    @media (max-width: 620px) { .pay .form { grid-template-columns: 1fr; } }
  `]
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  merchant = 'Music Streamer';
  amount = 19.9;
  loading = false;

  constructor(private txService: TransactionService, private toast: ToastService) {}

  ngOnInit(): void { this.load(); }

  load(): void { this.txService.getMine().subscribe((t) => (this.transactions = t)); }

  authorize(): void {
    this.loading = true;
    this.txService.authorize(this.merchant.trim(), this.amount).subscribe({
      next: (t) => {
        this.loading = false;
        if (t.status === 'Authorized') {
          this.toast.success(`Transação autorizada (${t.authorizationCode}). Comerciante e titular notificados.`);
        } else {
          this.toast.error(`Transação negada: ${t.declineReason}`);
        }
        this.load();
      },
      error: (e) => {
        this.loading = false;
        this.toast.error(e?.error?.detail ?? 'Erro ao processar a transação');
      }
    });
  }
}

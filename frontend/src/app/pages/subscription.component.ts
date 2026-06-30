import { Component, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SubscriptionService } from '../services/subscription.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { Plan, Subscription } from '../core/models';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <h1>Escolha seu plano</h1>
    <p class="muted">Ouça suas músicas sem limites. Cancele quando quiser.</p>

    @if (current) {
      <div class="current">
        <span>Plano atual: <strong>{{ current.planName }}</strong></span>
        <span class="pill green">{{ current.status }}</span>
        <span class="muted">R$ {{ current.monthlyPrice | number:'1.2-2' }}/mês</span>
      </div>
    }

    <div class="plans">
      @for (p of plans; track p.id; let i = $index) {
        <div class="plan" [class.featured]="i === 1">
          @if (i === 1) { <div class="ribbon">Popular</div> }
          <div class="pname">{{ p.name }}</div>
          <div class="price"><span class="cur">R$</span>{{ p.monthlyPrice | number:'1.2-2' }}<span class="per">/mês</span></div>
          <p class="muted desc">{{ p.description }}</p>
          <ul>
            <li>✓ {{ p.maxDevices }} dispositivo(s)</li>
            <li>✓ {{ p.type === 'Free' ? 'Com anúncios' : 'Sem anúncios' }}</li>
            <li>✓ Playlists e favoritos ilimitados</li>
          </ul>
          @if (auth.isLoggedIn()) {
            <button class="btn btn-primary" (click)="subscribe(p)"
                    [disabled]="current?.planId === p.id">
              {{ current?.planId === p.id ? 'Plano atual' : 'Assinar' }}
            </button>
          } @else {
            <a routerLink="/login"><button class="btn btn-ghost">Entrar para assinar</button></a>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .current { display: flex; align-items: center; gap: 12px; background: var(--panel);
      border-radius: 10px; padding: 12px 16px; margin: 16px 0 8px; }
    .plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px; margin-top: 22px; }
    .plan { position: relative; background: var(--panel); border: 1px solid var(--border);
      border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 8px; }
    .plan.featured { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
    .ribbon { position: absolute; top: -11px; right: 18px; background: var(--accent); color: #07210f;
      font-size: .72rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; }
    .pname { font-weight: 800; font-size: 1.1rem; }
    .price { font-size: 2rem; font-weight: 800; }
    .price .cur { font-size: 1rem; vertical-align: super; margin-right: 2px; }
    .price .per { font-size: .85rem; color: var(--muted); font-weight: 600; }
    .desc { min-height: 34px; }
    .plan ul { list-style: none; padding: 0; margin: 6px 0 14px; color: var(--muted); font-size: .9rem; display: grid; gap: 6px; }
    .plan .btn { margin-top: auto; }
  `]
})
export class SubscriptionComponent implements OnInit {
  plans: Plan[] = [];
  current: Subscription | null = null;

  constructor(private subs: SubscriptionService, public auth: AuthService, private toast: ToastService) {}

  ngOnInit(): void {
    this.subs.getPlans().subscribe((p) => (this.plans = p));
    if (this.auth.isLoggedIn()) {
      this.subs.getMine().subscribe({ next: (s) => (this.current = s), error: () => {} });
    }
  }

  subscribe(plan: Plan): void {
    this.subs.subscribe(plan.id).subscribe((s) => {
      this.current = s;
      this.toast.success(`Plano ${plan.name} ativado! Bom proveito 🎧`);
    });
  }
}

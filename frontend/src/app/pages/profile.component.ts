import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { SubscriptionService } from '../services/subscription.service';
import { PlaylistService } from '../services/playlist.service';
import { FavoriteService } from '../services/favorite.service';
import { TransactionService } from '../services/transaction.service';
import { IconComponent } from '../shared/icon.component';
import { initialOf } from '../shared/ui-util';
import { Subscription } from '../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="header">
      <div class="avatar">{{ initial }}</div>
      <div>
        <div class="kind">Perfil</div>
        <h1>{{ auth.user()?.name }}</h1>
        <p class="muted">{{ auth.user()?.email }}</p>
      </div>
      <div class="spacer"></div>
      <button class="btn btn-ghost" (click)="logout()"><app-icon name="logout" [size]="18" /> Sair</button>
    </div>

    <div class="stats">
      <div class="stat"><div class="n">{{ playlists }}</div><div class="l">Playlists</div></div>
      <div class="stat"><div class="n">{{ favorites }}</div><div class="l">Favoritos</div></div>
      <div class="stat"><div class="n">{{ transactions }}</div><div class="l">Transações</div></div>
    </div>

    <div class="panel sub">
      <div class="sub-head">
        <h2 style="margin:0"><app-icon name="card" [size]="18" /> Assinatura</h2>
        <a routerLink="/plans"><button class="btn btn-ghost btn-sm">Gerenciar plano</button></a>
      </div>
      @if (subscription) {
        <div class="sub-body">
          <div>
            <div class="plan">{{ subscription.planName }}</div>
            <div class="muted">R$ {{ subscription.monthlyPrice.toFixed(2) }}/mês</div>
          </div>
          <span class="pill" [class.green]="subscription.status === 'Active'">{{ statusLabel(subscription.status) }}</span>
        </div>
      } @else {
        <p class="muted">Você ainda não tem uma assinatura.
          <a routerLink="/plans" class="btn-link">Escolher um plano</a></p>
      }
    </div>

    <div class="links">
      <a routerLink="/playlists" class="link-card"><app-icon name="list" [size]="20" /> Minhas playlists</a>
      <a routerLink="/favorites" class="link-card"><app-icon name="heart" [size]="20" /> Favoritos</a>
      <a routerLink="/import" class="link-card"><app-icon name="upload" [size]="20" /> Importar música</a>
    </div>
  `,
  styles: [`
    .header { display: flex; align-items: center; gap: 18px; padding: 10px 4px 22px; }
    .avatar { width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center;
      font-size: 2rem; font-weight: 800; color: #07210f;
      background: linear-gradient(135deg, var(--accent), #0d6b32); }
    .header .kind { text-transform: uppercase; font-size: .72rem; letter-spacing: .08em; color: var(--muted); }
    .header h1 { font-size: 2.2rem; margin: 2px 0; }
    .header .spacer { flex: 1; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 18px; }
    .stat { background: var(--panel); border-radius: 12px; padding: 18px; text-align: center; }
    .stat .n { font-size: 1.8rem; font-weight: 800; }
    .stat .l { color: var(--muted); font-size: .85rem; }
    .sub-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .sub-head h2 { display: flex; align-items: center; gap: 8px; }
    .sub-body { display: flex; align-items: center; justify-content: space-between; }
    .sub-body .plan { font-weight: 700; font-size: 1.1rem; }
    .links { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-top: 16px; }
    .link-card { display: flex; align-items: center; gap: 12px; background: var(--panel); border-radius: 12px;
      padding: 16px; font-weight: 600; transition: background .15s; }
    .link-card:hover { background: var(--hover); }
    @media (max-width: 560px) { .header h1 { font-size: 1.6rem; } }
  `]
})
export class ProfileComponent implements OnInit {
  subscription: Subscription | null = null;
  playlists = 0;
  favorites = 0;
  transactions = 0;

  constructor(
    public auth: AuthService,
    private subs: SubscriptionService,
    private playlistSvc: PlaylistService,
    private favSvc: FavoriteService,
    private txSvc: TransactionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.subs.getMine().subscribe({ next: (s) => (this.subscription = s), error: () => {} });
    this.playlistSvc.getMine().subscribe((p) => (this.playlists = p.length));
    this.favSvc.getMine().subscribe((f) => (this.favorites = f.length));
    this.txSvc.getMine().subscribe((t) => (this.transactions = t.length));
  }

  get initial(): string { return initialOf(this.auth.user()?.name ?? '?'); }

  statusLabel(s: string): string {
    return s === 'Active' ? 'Ativa' : s === 'PendingPayment' ? 'Pendente' : s;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}

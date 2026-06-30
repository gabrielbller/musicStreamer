import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from './core/auth.service';
import { PlayerBarComponent } from './shared/player-bar.component';
import { ToastHostComponent } from './shared/toast-host.component';
import { IconComponent } from './shared/icon.component';
import { initialOf } from './shared/ui-util';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, PlayerBarComponent, ToastHostComponent, IconComponent],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><span class="logo"><app-icon name="music" [size]="18" /></span> Music Streamer</div>

        <a class="nav-link" routerLink="/home" routerLinkActive="active"><app-icon name="home" [size]="20" /> Início</a>
        <a class="nav-link" routerLink="/search" routerLinkActive="active"><app-icon name="search" [size]="20" /> Buscar</a>
        <a class="nav-link" routerLink="/plans" routerLinkActive="active"><app-icon name="card" [size]="20" /> Planos</a>

        @if (auth.isLoggedIn()) {
          <div class="nav-sep"></div>
          <a class="nav-link" routerLink="/playlists" routerLinkActive="active"><app-icon name="list" [size]="20" /> Playlists</a>
          <a class="nav-link" routerLink="/favorites" routerLinkActive="active"><app-icon name="heart" [size]="20" /> Favoritos</a>
          <a class="nav-link" routerLink="/import" routerLinkActive="active"><app-icon name="upload" [size]="20" /> Importar</a>
          <a class="nav-link" routerLink="/transactions" routerLinkActive="active"><app-icon name="card" [size]="20" /> Pagamentos</a>
        }

        <div class="foot">© {{ year }} Music Streamer<br />Projeto acadêmico · ASP.NET + Angular</div>
      </aside>

      <div class="main-wrap">
        <div class="main">
          <div class="topbar">
            <div class="spacer"></div>
            @if (auth.isLoggedIn()) {
              <div class="account-pill">
                <a routerLink="/profile" class="acc" title="Ver perfil">
                  <span class="av">{{ initial }}</span>
                  {{ auth.user()?.name }}
                </a>
                <button class="logout" (click)="logout()" title="Sair"><app-icon name="logout" [size]="16" /></button>
              </div>
            } @else {
              <a routerLink="/login"><button class="btn btn-ghost btn-sm">Entrar</button></a>
              <a routerLink="/register"><button class="btn btn-primary btn-sm">Criar conta</button></a>
            }
          </div>

          <router-outlet />
        </div>
      </div>
    </div>

    <app-player-bar />
    <app-toast-host />
  `,
  styles: [`
    .nav-link { display: flex; align-items: center; gap: 14px; }
    .account-pill .acc { display: flex; align-items: center; gap: 8px; color: inherit; }
    .account-pill .acc:hover { color: #fff; }
    .logout { background: none; border: none; color: var(--muted); cursor: pointer; margin-left: 6px;
      display: grid; place-items: center; padding: 2px; }
    .logout:hover { color: var(--text); }
  `]
})
export class AppComponent {
  year = new Date().getFullYear();
  constructor(public auth: AuthService, private router: Router) {}

  get initial(): string { return initialOf(this.auth.user()?.name ?? '?'); }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}

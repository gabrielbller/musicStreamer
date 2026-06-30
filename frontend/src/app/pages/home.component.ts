import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogService } from '../services/catalog.service';
import { AuthService } from '../core/auth.service';
import { CoverComponent } from '../shared/cover.component';
import { IconComponent } from '../shared/icon.component';
import { Band } from '../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CoverComponent, IconComponent],
  template: `
    <section class="hero">
      <h1>{{ greeting }}@if (auth.isLoggedIn()) { , {{ firstName }} }</h1>
      <p class="muted">Ouça bandas, monte playlists e descubra músicas novas.</p>
      <button class="btn btn-primary" style="margin-top:14px" routerLink="/search">
        <app-icon name="search" [size]="18" /> Buscar bandas e músicas
      </button>
    </section>

    <section class="section">
      <div class="section-head"><h2>Explorar bandas</h2></div>
      <div class="grid-cards">
        @for (b of bands; track b.id) {
          <div class="card" [routerLink]="['/bands', b.id]">
            <app-cover [seed]="b.name" [size]="133"></app-cover>
            <div class="card-title">{{ b.name }}</div>
            <div class="card-sub">{{ b.genre }} · {{ b.country }}</div>
            <button class="play-fab" (click)="open($event, b.id)"><app-icon name="play" [size]="20" /></button>
          </div>
        }
      </div>
      @if (!bands.length) { <p class="muted">Carregando catálogo…</p> }
    </section>
  `,
  styles: [`.hero { padding: 18px 4px 26px; } .hero h1 { font-size: 2.4rem; }`]
})
export class HomeComponent implements OnInit {
  bands: Band[] = [];

  constructor(private catalog: CatalogService, public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.catalog.getBands().subscribe((b) => (this.bands = b));
  }

  open(e: Event, id: number): void {
    e.stopPropagation();
    this.router.navigate(['/bands', id]);
  }

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  get firstName(): string {
    return this.auth.user()?.name?.split(' ')[0] ?? '';
  }
}

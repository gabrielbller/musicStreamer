import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../services/favorite.service';
import { FavoritesStore } from '../core/favorites.store';
import { ToastService } from '../core/toast.service';
import { CoverComponent } from '../shared/cover.component';
import { IconComponent } from '../shared/icon.component';
import { Favorite } from '../core/models';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, CoverComponent, IconComponent],
  template: `
    <h1>Seus favoritos</h1>
    @if (!favorites.length) { <p class="muted" style="margin-top:14px">Você ainda não favoritou músicas ou bandas.</p> }

    @if (favorites.length) {
    <div class="panel" style="margin-top:16px">
      @for (f of favorites; track f.id) {
        <div class="fav-row">
          <div class="s-main" style="display:flex;align-items:center;gap:12px;min-width:0">
            <app-cover [seed]="f.title" [size]="44" [round]="f.type === 'Band'"></app-cover>
            <div style="min-width:0">
              <div class="s-title" style="font-weight:600">
                @if (f.type === 'Band') {
                  <a [routerLink]="['/bands', f.bandId]">{{ f.title }}</a>
                } @else { {{ f.title }} }
              </div>
              <span class="pill" [class.green]="f.type==='Band'">{{ f.type === 'Band' ? 'Banda' : 'Música' }}</span>
            </div>
          </div>
          <button class="icon-btn" (click)="remove(f)" title="Remover"><app-icon name="trash" [size]="17" /></button>
        </div>
      }
    </div>
    }
  `,
  styles: [`
    .fav-row { display: flex; align-items: center; justify-content: space-between; padding: 10px; border-radius: 8px; }
    .fav-row:hover { background: var(--panel-2); }
  `]
})
export class FavoritesComponent implements OnInit {
  favorites: Favorite[] = [];

  constructor(
    private favService: FavoriteService,
    private store: FavoritesStore,
    private toast: ToastService
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void { this.favService.getMine().subscribe((f) => (this.favorites = f)); }

  remove(f: Favorite): void {
    this.favService.remove(f.id).subscribe(() => {
      this.toast.info(`"${f.title}" removido dos favoritos`);
      this.store.reload();
      this.load();
    });
  }
}

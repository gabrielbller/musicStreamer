import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CatalogService } from '../services/catalog.service';
import { FavoritesStore } from '../core/favorites.store';
import { PlaylistService } from '../services/playlist.service';
import { PlayerService } from '../core/player.service';
import { ToastService } from '../core/toast.service';
import { AuthService } from '../core/auth.service';
import { CoverComponent } from '../shared/cover.component';
import { SongListComponent } from '../shared/song-list.component';
import { IconComponent } from '../shared/icon.component';
import { BandDetails, Playlist, Song } from '../core/models';

@Component({
  selector: 'app-band-details',
  standalone: true,
  imports: [CoverComponent, SongListComponent, IconComponent],
  template: `
    @if (band) {
      <div class="detail-head">
        <app-cover [seed]="band.name" [size]="190"></app-cover>
        <div class="info">
          <div class="kind">Banda</div>
          <h1>{{ band.name }}</h1>
          <p class="muted">{{ band.genre }} · {{ band.country }} · {{ totalSongs }} músicas</p>
          <p class="muted" style="max-width:640px">{{ band.bio }}</p>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-primary btn-play" (click)="playAll()" [disabled]="!allSongs.length">
          <app-icon name="play" [size]="20" /> Tocar
        </button>
        @if (auth.isLoggedIn()) {
          <button class="btn btn-ghost" (click)="favoriteBand()">
            <app-icon [name]="favs.isBandFav(band.id) ? 'heart-filled' : 'heart'" [size]="18" />
            {{ favs.isBandFav(band.id) ? 'Favoritada' : 'Favoritar' }}
          </button>
        }
      </div>

      @for (album of band.albums; track album.id) {
        <section class="section">
          <div class="album-head">
            <app-cover [seed]="album.title" [size]="48"></app-cover>
            <div>
              <h2 style="margin:0">{{ album.title }}</h2>
              <span class="muted" style="font-size:.82rem">Álbum · {{ album.releaseYear }}</span>
            </div>
          </div>
          <div class="panel">
            <app-song-list [songs]="album.songs" [playlists]="playlists"></app-song-list>
          </div>
        </section>
      }
    } @else {
      <p class="muted">Carregando…</p>
    }
  `,
  styles: [`
    .actions { display: flex; gap: 12px; align-items: center; margin: 6px 4px 24px; }
    .album-head { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
  `]
})
export class BandDetailsComponent implements OnInit {
  band: BandDetails | null = null;
  playlists: Playlist[] = [];
  allSongs: Song[] = [];

  constructor(
    private route: ActivatedRoute,
    private catalog: CatalogService,
    public favs: FavoritesStore,
    private playlistSvc: PlaylistService,
    private player: PlayerService,
    private toast: ToastService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.catalog.getBand(id).subscribe((b) => {
      this.band = b;
      this.allSongs = b.albums.flatMap((a) => a.songs);
    });
    if (this.auth.isLoggedIn()) this.playlistSvc.getMine().subscribe((p) => (this.playlists = p));
  }

  get totalSongs(): number { return this.allSongs.length; }

  playAll(): void {
    if (this.allSongs.length) this.player.play(this.allSongs[0], this.allSongs);
  }

  favoriteBand(): void {
    if (!this.band) return;
    const name = this.band.name;
    this.favs.toggleBand(this.band.id).subscribe({
      next: (added) => this.toast.success(added
        ? `"${name}" adicionada aos favoritos`
        : `"${name}" removida dos favoritos`),
      error: (e) => this.toast.error(e?.error?.detail ?? 'Erro ao favoritar')
    });
  }
}

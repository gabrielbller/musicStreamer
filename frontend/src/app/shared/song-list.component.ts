import { Component, HostListener, Input } from '@angular/core';
import { CoverComponent } from './cover.component';
import { IconComponent } from './icon.component';
import { Playlist, Song } from '../core/models';
import { PlayerService } from '../core/player.service';
import { PlaylistService } from '../services/playlist.service';
import { ToastService } from '../core/toast.service';
import { AuthService } from '../core/auth.service';
import { FavoritesStore } from '../core/favorites.store';
import { formatTime } from './ui-util';

/** Lista de músicas reutilizável: tocar, favoritar (toggle) e adicionar à playlist escolhida. */
@Component({
  selector: 'app-song-list',
  standalone: true,
  imports: [CoverComponent, IconComponent],
  template: `
    @for (s of songs; track s.id; let i = $index) {
      <div class="song-row" [class.playing]="player.isCurrent(s.id)">
        <button class="idx" (click)="toggle(s)" title="Tocar">
          <span class="num">{{ i + 1 }}</span>
          <span class="ic"><app-icon [name]="player.isCurrent(s.id) && player.isPlaying() ? 'pause' : 'play'" [size]="15" /></span>
        </button>

        <div class="s-main">
          @if (showCover) { <app-cover [seed]="s.bandName || s.title" [size]="40"></app-cover> }
          <div style="min-width:0">
            <div class="s-title">{{ s.title }}</div>
            <div class="s-sub">{{ s.bandName }}@if (s.albumTitle) { · {{ s.albumTitle }} }</div>
          </div>
        </div>

        <div class="s-right">
          @if (auth.isLoggedIn()) {
            <button class="icon-btn" [class.active]="favs.isSongFav(s.id)" (click)="favorite(s)"
                    [title]="favs.isSongFav(s.id) ? 'Remover dos favoritos' : 'Favoritar'">
              <app-icon [name]="favs.isSongFav(s.id) ? 'heart-filled' : 'heart'" [size]="17" />
            </button>

            <div class="add-wrap">
              <button class="icon-btn" (click)="openMenu($event, s.id)" title="Adicionar à playlist">
                <app-icon name="plus" [size]="18" />
              </button>
              @if (menuFor === s.id) {
                <div class="menu" (click)="$event.stopPropagation()">
                  <div class="menu-head">Adicionar a…</div>
                  @if (!playlists.length) {
                    <div class="menu-empty">Você ainda não tem playlists.</div>
                  }
                  @for (p of playlists; track p.id) {
                    <button class="menu-item" (click)="addTo(s, p)">
                      <app-icon name="list" [size]="15" /> {{ p.name }}
                    </button>
                  }
                </div>
              }
            </div>
          }
          <span class="dur">{{ fmt(s.durationSeconds) }}</span>
        </div>
      </div>
    }
  `,
  styles: [`
    .idx {
      position: relative; width: 28px; height: 28px; background: none; border: none;
      color: var(--muted); cursor: pointer; display: grid; place-items: center; font-size: .85rem;
    }
    .idx .ic { display: none; color: var(--text); }
    .song-row:hover .idx .num, .song-row.playing .idx .num { display: none; }
    .song-row:hover .idx .ic, .song-row.playing .idx .ic { display: inline; }
    .song-row.playing .idx .ic { color: var(--accent); }
    .s-right { display: flex; align-items: center; gap: 8px; }
    .s-right .icon-btn:not(.active) { opacity: 0; }
    .song-row:hover .s-right .icon-btn { opacity: 1; }
    .dur { color: var(--muted); font-size: .8rem; width: 42px; text-align: right; }
    .add-wrap { position: relative; }
    .menu {
      position: absolute; right: 0; bottom: 38px; z-index: 50; width: 220px;
      background: #20242e; border: 1px solid #333a46; border-radius: 10px; padding: 6px;
      box-shadow: 0 12px 32px rgba(0,0,0,.5);
    }
    .menu-head { font-size: .72rem; color: var(--muted); padding: 6px 8px; }
    .menu-empty { font-size: .82rem; color: var(--muted); padding: 6px 8px; }
    .menu-item {
      display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
      background: none; border: none; color: var(--text); padding: 8px; border-radius: 6px;
      cursor: pointer; font-size: .88rem;
    }
    .menu-item:hover { background: var(--hover); }
  `]
})
export class SongListComponent {
  @Input() songs: Song[] = [];
  @Input() playlists: Playlist[] = [];
  @Input() showCover = true;

  menuFor: number | null = null;
  fmt = formatTime;

  constructor(
    public player: PlayerService,
    public auth: AuthService,
    public favs: FavoritesStore,
    private playlistSvc: PlaylistService,
    private toast: ToastService
  ) {}

  @HostListener('document:click')
  closeMenu(): void { this.menuFor = null; }

  toggle(song: Song): void {
    if (this.player.isCurrent(song.id)) this.player.toggle();
    else this.player.play(song, this.songs);
  }

  favorite(song: Song): void {
    this.favs.toggleSong(song).subscribe({
      next: (added) => this.toast.success(added
        ? `"${song.title}" adicionada aos favoritos`
        : `"${song.title}" removida dos favoritos`),
      error: (e) => this.toast.error(e?.error?.detail ?? 'Erro ao favoritar')
    });
  }

  openMenu(e: Event, songId: number): void {
    e.stopPropagation();
    this.menuFor = this.menuFor === songId ? null : songId;
  }

  addTo(song: Song, playlist: Playlist): void {
    this.menuFor = null;
    this.playlistSvc.addSong(playlist.id, song.id).subscribe({
      next: () => this.toast.success(`Adicionada a "${playlist.name}"`),
      error: (e) => this.toast.error(e?.error?.detail ?? 'Erro ao adicionar')
    });
  }
}

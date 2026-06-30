import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PlaylistService } from '../services/playlist.service';
import { PlayerService } from '../core/player.service';
import { ToastService } from '../core/toast.service';
import { CoverComponent } from '../shared/cover.component';
import { IconComponent } from '../shared/icon.component';
import { PlaylistDetails, Song } from '../core/models';
import { formatTime } from '../shared/ui-util';

@Component({
  selector: 'app-playlist-details',
  standalone: true,
  imports: [CoverComponent, IconComponent, FormsModule],
  template: `
    @if (playlist) {
      <div class="detail-head">
        <app-cover [seed]="playlist.name" [size]="190"></app-cover>
        <div class="info">
          <div class="kind">Playlist @if (playlist.isPublic) { · Pública } @else { · Privada }</div>
          <h1>{{ playlist.name }}</h1>
          <p class="muted">{{ playlist.description || 'Sem descrição' }}</p>
          <p class="muted">{{ playlist.songs.length }} música(s)</p>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-primary btn-play" (click)="playAll()" [disabled]="!playlist.songs.length">
          <app-icon name="play" [size]="20" /> Tocar
        </button>
        <button class="btn btn-ghost" (click)="startEdit()"><app-icon name="edit" [size]="18" /> Editar</button>
      </div>

      @if (editing) {
        <div class="panel edit">
          <h2 style="margin-top:0">Editar playlist</h2>
          <div class="field">
            <label>Nome</label>
            <input class="input" [(ngModel)]="editName" />
          </div>
          <div class="field">
            <label>Descrição</label>
            <input class="input" [(ngModel)]="editDesc" placeholder="Opcional" />
          </div>
          <label class="check">
            <input type="checkbox" [(ngModel)]="editPublic" /> Playlist pública
          </label>
          <div class="row" style="gap:10px; margin-top:12px">
            <button class="btn btn-primary" (click)="save()" [disabled]="!editName.trim()">Salvar</button>
            <button class="btn btn-ghost" (click)="editing = false">Cancelar</button>
          </div>
        </div>
      }

      @if (!playlist.songs.length) {
        <p class="muted">Playlist vazia. Abra uma banda e use o + para adicionar músicas.</p>
      } @else {
        <div class="panel">
          @for (s of playlist.songs; track s.id; let i = $index) {
            <div class="song-row" [class.playing]="player.isCurrent(s.id)">
              <button class="idx" (click)="toggle(s)">
                <span class="num">{{ i + 1 }}</span>
                <span class="ic"><app-icon [name]="player.isCurrent(s.id) && player.isPlaying() ? 'pause' : 'play'" [size]="15" /></span>
              </button>
              <div class="s-main">
                <app-cover [seed]="s.bandName || s.title" [size]="40"></app-cover>
                <div style="min-width:0">
                  <div class="s-title">{{ s.title }}</div>
                  <div class="s-sub">{{ s.bandName }}</div>
                </div>
              </div>
              <div class="s-right">
                <span class="dur">{{ fmt(s.durationSeconds) }}</span>
                <button class="icon-btn" (click)="remove(s.id)" title="Remover"><app-icon name="trash" [size]="17" /></button>
              </div>
            </div>
          }
        </div>
      }
    }
  `,
  styles: [`
    .actions { display: flex; gap: 12px; align-items: center; margin: 6px 4px 22px; }
    .edit { max-width: 520px; margin-bottom: 20px; }
    .edit .field { margin-bottom: 12px; }
    .edit label { display: block; margin-bottom: 6px; color: var(--muted); font-size: .85rem; }
    .check { display: flex; align-items: center; gap: 8px; color: var(--text); }
    .check input { width: auto; }
    .idx { position: relative; width: 28px; height: 28px; background: none; border: none; color: var(--muted); cursor: pointer; display: grid; place-items: center; }
    .idx .ic { display: none; color: var(--text); }
    .song-row:hover .idx .num, .song-row.playing .idx .num { display: none; }
    .song-row:hover .idx .ic, .song-row.playing .idx .ic { display: inline; }
    .song-row.playing .idx .ic { color: var(--accent); }
    .s-right { display: flex; align-items: center; gap: 10px; }
    .dur { color: var(--muted); font-size: .8rem; }
  `]
})
export class PlaylistDetailsComponent implements OnInit {
  playlist: PlaylistDetails | null = null;
  private id = 0;
  fmt = formatTime;

  editing = false;
  editName = '';
  editDesc = '';
  editPublic = false;

  constructor(
    private route: ActivatedRoute,
    private playlistSvc: PlaylistService,
    public player: PlayerService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load(): void { this.playlistSvc.get(this.id).subscribe((p) => (this.playlist = p)); }

  startEdit(): void {
    if (!this.playlist) return;
    this.editName = this.playlist.name;
    this.editDesc = this.playlist.description;
    this.editPublic = this.playlist.isPublic;
    this.editing = true;
  }

  save(): void {
    this.playlistSvc.update(this.id, this.editName.trim(), this.editDesc.trim(), this.editPublic).subscribe({
      next: () => { this.editing = false; this.toast.success('Playlist atualizada'); this.load(); },
      error: (e) => this.toast.error(e?.error?.detail ?? 'Erro ao salvar')
    });
  }

  toggle(song: Song): void {
    if (this.player.isCurrent(song.id)) this.player.toggle();
    else this.player.play(song, this.playlist?.songs ?? [song]);
  }

  playAll(): void {
    const songs = this.playlist?.songs ?? [];
    if (songs.length) this.player.play(songs[0], songs);
  }

  remove(songId: number): void {
    this.playlistSvc.removeSong(this.id, songId).subscribe(() => {
      this.toast.info('Música removida da playlist');
      this.load();
    });
  }
}

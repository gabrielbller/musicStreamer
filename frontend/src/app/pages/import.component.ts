import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ImportService } from '../services/import.service';
import { CatalogService } from '../services/catalog.service';
import { ToastService } from '../core/toast.service';
import { PlayerService } from '../core/player.service';
import { IconComponent } from '../shared/icon.component';
import { formatTime } from '../shared/ui-util';
import { Band, Song } from '../core/models';

@Component({
  selector: 'app-import',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <h1>Importar música</h1>
    <p class="muted">Envie um arquivo de áudio (mp3, wav, ogg, m4a…) que você tem direito de usar.
      Ele é salvo na API e fica disponível para tocar.</p>

    <div class="panel import">
      <label class="dropzone" [class.has]="file">
        <input type="file" accept="audio/*" (change)="onFile($event)" hidden />
        <app-icon name="upload" [size]="28" />
        @if (!file) {
          <div><strong>Escolher arquivo de áudio</strong><div class="muted">ou arraste e solte aqui</div></div>
        } @else {
          <div><strong>{{ file.name }}</strong>
            <div class="muted">{{ (file.size / 1048576).toFixed(1) }} MB @if (duration) { · {{ fmt(duration) }} }</div>
          </div>
        }
      </label>

      <div class="grid2">
        <div class="field">
          <label>Título *</label>
          <input class="input" [(ngModel)]="title" placeholder="Nome da música" />
        </div>

        <div class="field autocomplete">
          <label>Banda / Artista *</label>
          <input class="input" [(ngModel)]="bandName" placeholder="Digite para buscar ou criar"
                 (focus)="sugOpen = true" (ngModelChange)="sugOpen = true"
                 (blur)="closeSug()" autocomplete="off" />
          @if (sugOpen && suggestions().length) {
            <div class="sug">
              <div class="sug-head">Artistas cadastrados</div>
              @for (b of suggestions(); track b) {
                <button type="button" class="sug-item" (mousedown)="pick(b)">
                  <app-icon name="music" [size]="14" /> {{ b }}
                </button>
              }
            </div>
          }
        </div>

        <div class="field">
          <label>Álbum (opcional)</label>
          <input class="input" [(ngModel)]="albumTitle" placeholder="Ex.: A Night at the Opera" />
        </div>
        <div class="field">
          <label>Ano (opcional)</label>
          <input class="input" type="number" [(ngModel)]="releaseYear" placeholder="1975" />
        </div>
      </div>

      <button class="btn btn-primary" (click)="submit()"
              [disabled]="uploading || !file || !title.trim() || !bandName.trim()">
        <app-icon name="upload" [size]="18" /> {{ uploading ? 'Enviando…' : 'Importar música' }}
      </button>
    </div>
  `,
  styles: [`
    .import { max-width: 640px; display: flex; flex-direction: column; gap: 16px; }
    .dropzone {
      display: flex; align-items: center; gap: 14px; padding: 22px; border-radius: 12px;
      border: 2px dashed #3a4150; background: var(--panel-2); cursor: pointer; color: var(--muted);
      transition: border-color .15s, background .15s;
    }
    .dropzone:hover { border-color: var(--accent); }
    .dropzone.has { border-style: solid; border-color: var(--accent); color: var(--text); }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .field { margin: 0; }
    .autocomplete { position: relative; }
    .sug {
      position: absolute; left: 0; right: 0; top: 100%; margin-top: 4px; z-index: 60;
      background: #20242e; border: 1px solid #333a46; border-radius: 10px; padding: 6px;
      box-shadow: 0 12px 32px rgba(0,0,0,.5); max-height: 220px; overflow-y: auto;
    }
    .sug-head { font-size: .72rem; color: var(--muted); padding: 6px 8px; }
    .sug-item {
      display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
      background: none; border: none; color: var(--text); padding: 8px; border-radius: 6px;
      cursor: pointer; font-size: .9rem;
    }
    .sug-item:hover { background: var(--hover); }
    @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } }
  `]
})
export class ImportComponent implements OnInit {
  file: File | null = null;
  title = '';
  bandName = '';
  albumTitle = '';
  releaseYear?: number;
  duration = 0;
  uploading = false;
  sugOpen = false;
  fmt = formatTime;

  private bands: string[] = [];

  constructor(
    private importSvc: ImportService,
    private catalog: CatalogService,
    private toast: ToastService,
    private player: PlayerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.catalog.getBands().subscribe((b: Band[]) => (this.bands = b.map((x) => x.name)));
  }

  /** Artistas que combinam com o texto digitado (filtro conforme digita). */
  suggestions(): string[] {
    const term = this.bandName.trim().toLowerCase();
    const list = term
      ? this.bands.filter((n) => n.toLowerCase().includes(term) && n.toLowerCase() !== term)
      : this.bands;
    return list.slice(0, 8);
  }

  pick(name: string): void {
    this.bandName = name;
    this.sugOpen = false;
  }

  closeSug(): void {
    setTimeout(() => (this.sugOpen = false), 150);
  }

  onFile(e: Event): void {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f) return;
    this.file = f;
    if (!this.title) this.title = f.name.replace(/\.[^.]+$/, '');

    const url = URL.createObjectURL(f);
    const audio = new Audio(url);
    audio.addEventListener('loadedmetadata', () => {
      this.duration = Math.round(audio.duration) || 0;
      URL.revokeObjectURL(url);
    });
  }

  submit(): void {
    if (!this.file) return;
    const fd = new FormData();
    fd.append('file', this.file);
    fd.append('title', this.title.trim());
    fd.append('bandName', this.bandName.trim());
    if (this.albumTitle.trim()) fd.append('albumTitle', this.albumTitle.trim());
    if (this.releaseYear) fd.append('releaseYear', String(this.releaseYear));
    fd.append('durationSeconds', String(this.duration || 0));

    this.uploading = true;
    this.importSvc.import(fd).subscribe({
      next: (song: Song) => {
        this.uploading = false;
        this.toast.success(`"${song.title}" importada! Tocando agora.`);
        this.player.play(song, [song]);
        this.router.navigate(['/bands', song.bandId]);
      },
      error: (e) => {
        this.uploading = false;
        this.toast.error(e?.error?.detail ?? 'Falha ao importar a música.');
      }
    });
  }
}

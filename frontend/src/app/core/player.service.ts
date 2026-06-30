import { Injectable, signal } from '@angular/core';
import { Song } from './models';
import { ToastService } from './toast.service';
import { environment } from '../../environments/environment';

/**
 * Player de áudio global. Mantém um único elemento <audio> e expõe o estado por signals,
 * de modo que a música continua tocando ao navegar entre as páginas (como no Spotify).
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  private readonly audio = new Audio();
  private queue: Song[] = [];
  private index = -1;

  readonly current = signal<Song | null>(null);
  readonly isPlaying = signal(false);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly volume = signal(0.8);

  constructor(private toast: ToastService) {
    this.audio.volume = this.volume();
    this.audio.addEventListener('timeupdate', () => this.currentTime.set(this.audio.currentTime || 0));
    this.audio.addEventListener('durationchange', () => this.duration.set(this.audio.duration || 0));
    this.audio.addEventListener('play', () => this.isPlaying.set(true));
    this.audio.addEventListener('pause', () => this.isPlaying.set(false));
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('error', () => {
      if (this.current()) this.toast.error('Não foi possível tocar esta faixa.');
    });
  }

  /** Toca uma música; opcionalmente define a fila (ex.: o álbum/playlist inteiro). */
  play(song: Song, queue?: Song[]): void {
    if (!song.previewUrl) {
      this.toast.error('Preview indisponível para esta música.');
      return;
    }
    this.queue = queue && queue.length ? queue : [song];
    this.index = Math.max(0, this.queue.findIndex((s) => s.id === song.id));
    this.load();
  }

  toggle(): void {
    if (!this.current()) return;
    if (this.audio.paused) this.audio.play().catch(() => {});
    else this.audio.pause();
  }

  next(): void {
    if (this.index < this.queue.length - 1) {
      this.index++;
      this.load();
    } else {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
  }

  previous(): void {
    if (this.currentTime() > 3 || this.index <= 0) {
      this.audio.currentTime = 0;
      return;
    }
    this.index--;
    this.load();
  }

  seek(seconds: number): void {
    this.audio.currentTime = seconds;
    this.currentTime.set(seconds);
  }

  setVolume(value: number): void {
    this.volume.set(value);
    this.audio.volume = value;
  }

  isCurrent(songId: number): boolean {
    return this.current()?.id === songId;
  }

  private load(): void {
    const song = this.queue[this.index];
    if (!song) return;
    this.current.set(song);
    this.audio.src = this.resolveUrl(song.previewUrl);
    this.audio.play().catch(() => {});
  }

  /** URLs relativas (/audio/...) são resolvidas contra a origem da API. */
  private resolveUrl(url: string): string {
    if (!url) return url;
    if (/^https?:\/\//i.test(url)) return url;
    const origin = environment.apiUrl.replace(/\/api\/?$/i, '');
    return origin + url;
  }
}

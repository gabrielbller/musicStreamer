import { Component } from '@angular/core';
import { CoverComponent } from './cover.component';
import { IconComponent } from './icon.component';
import { PlayerService } from '../core/player.service';
import { formatTime } from './ui-util';

/** Barra de reprodução fixa no rodapé, semelhante à do Spotify. */
@Component({
  selector: 'app-player-bar',
  standalone: true,
  imports: [CoverComponent, IconComponent],
  template: `
    <div class="player">
      <div class="track">
        @if (player.current(); as song) {
          <app-cover [seed]="song.bandName || song.title" [size]="56"></app-cover>
          <div class="meta">
            <div class="title">{{ song.title }}</div>
            <div class="artist">{{ song.bandName }}</div>
          </div>
        } @else {
          <div class="meta"><div class="artist">Selecione uma música para tocar</div></div>
        }
      </div>

      <div class="controls">
        <div class="buttons">
          <button class="ghost" (click)="player.previous()" [disabled]="!player.current()" title="Anterior">
            <app-icon name="prev" [size]="20" />
          </button>
          <button class="play" (click)="player.toggle()" [disabled]="!player.current()" title="Tocar/Pausar">
            <app-icon [name]="player.isPlaying() ? 'pause' : 'play'" [size]="20" />
          </button>
          <button class="ghost" (click)="player.next()" [disabled]="!player.current()" title="Próxima">
            <app-icon name="next" [size]="20" />
          </button>
        </div>
        <div class="seek">
          <span class="time">{{ fmt(player.currentTime()) }}</span>
          <input type="range" min="0" [max]="player.duration() || 0" step="0.1"
                 [style.background]="trackFill(player.currentTime(), player.duration())"
                 [value]="player.currentTime()" (input)="onSeek($event)"
                 [disabled]="!player.current()" />
          <span class="time">{{ fmt(player.duration()) }}</span>
        </div>
      </div>

      <div class="volume">
        <app-icon name="volume" [size]="18" />
        <input type="range" min="0" max="1" step="0.01"
               [style.background]="trackFill(player.volume(), 1)"
               [value]="player.volume()" (input)="onVolume($event)" />
      </div>
    </div>
  `,
  styles: [`
    .player {
      position: fixed; left: 0; right: 0; bottom: 0; height: 88px; z-index: 900;
      display: grid; grid-template-columns: 1fr 2fr 1fr; align-items: center; gap: 16px;
      padding: 0 20px; background: #0a0c10; border-top: 1px solid #1e222b;
    }
    .track { display: flex; align-items: center; gap: 14px; min-width: 0; }
    .meta { min-width: 0; }
    .title { font-weight: 700; font-size: .95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .artist { color: #9aa0aa; font-size: .8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .controls { display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .buttons { display: flex; align-items: center; gap: 18px; }
    .buttons .ghost { background: none; border: none; color: #b6bcc6; cursor: pointer; padding: 4px;
      display: grid; place-items: center; transition: color .15s, transform .1s; }
    .buttons .ghost:hover:not(:disabled) { color: #fff; transform: scale(1.08); }
    .buttons .ghost:disabled { color: #4a505b; cursor: default; }
    .play {
      width: 38px; height: 38px; border-radius: 50%; background: #fff; color: #000; border: none;
      display: grid; place-items: center; cursor: pointer; transition: transform .1s ease;
    }
    .play:hover:not(:disabled) { transform: scale(1.08); }
    .play:disabled { background: #5a606b; color: #2a2f38; cursor: default; }
    .seek { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 600px; }
    .time { color: #9aa0aa; font-size: .72rem; width: 38px; text-align: center; font-variant-numeric: tabular-nums; }
    .volume { display: flex; align-items: center; gap: 10px; justify-content: flex-end; color: #b6bcc6; }
    input[type=range] {
      -webkit-appearance: none; appearance: none; height: 5px; border-radius: 5px;
      background: #3a4150; outline: none; cursor: pointer; padding: 0; width: 100%;
    }
    .volume input[type=range] { width: 110px; }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%; background: #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,.4); transition: transform .1s;
    }
    input[type=range]:hover::-webkit-slider-thumb { transform: scale(1.2); }
    @media (max-width: 820px) { .volume { display: none; } .player { grid-template-columns: 1fr 1.6fr; } }
  `]
})
export class PlayerBarComponent {
  constructor(public player: PlayerService) {}
  fmt = formatTime;
  onSeek(e: Event): void { this.player.seek(+(e.target as HTMLInputElement).value); }
  onVolume(e: Event): void { this.player.setVolume(+(e.target as HTMLInputElement).value); }

  /** Gradiente que preenche a parte tocada da barra em verde. */
  trackFill(value: number, max: number): string {
    const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
    return `linear-gradient(to right, #1db954 0%, #1db954 ${pct}%, #3a4150 ${pct}%, #3a4150 100%)`;
  }
}

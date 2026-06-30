import { Component, Input } from '@angular/core';
import { gradientFor, initialOf } from './ui-util';

/** Capa em gradiente com a inicial — placeholder de arte estilo Spotify. */
@Component({
  selector: 'app-cover',
  standalone: true,
  template: `
    <div class="cover" [class.round]="round"
         [style.width.px]="size" [style.height.px]="size"
         [style.background]="bg" [style.fontSize.px]="size * 0.4">
      <span>{{ initial }}</span>
    </div>
  `,
  styles: [`
    .cover {
      display: flex; align-items: center; justify-content: center;
      border-radius: 8px; color: rgba(255,255,255,.92); font-weight: 800;
      box-shadow: 0 6px 18px rgba(0,0,0,.35); flex: none; overflow: hidden;
      text-shadow: 0 1px 4px rgba(0,0,0,.3);
    }
    .cover.round { border-radius: 50%; }
  `]
})
export class CoverComponent {
  @Input() seed = '';
  @Input() size = 56;
  @Input() round = false;

  get bg(): string { return gradientFor(this.seed); }
  get initial(): string { return initialOf(this.seed); }
}

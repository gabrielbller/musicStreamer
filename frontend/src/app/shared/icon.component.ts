import { Component, Input } from '@angular/core';

export type IconName =
  | 'play' | 'pause' | 'prev' | 'next' | 'search' | 'home' | 'heart' | 'heart-filled'
  | 'plus' | 'trash' | 'list' | 'card' | 'volume' | 'upload' | 'music' | 'logout'
  | 'check' | 'x' | 'clock' | 'edit' | 'user';

const FILLED = new Set<IconName>(['play', 'pause', 'prev', 'next', 'heart-filled']);

/** Ícones SVG inline (estilo Lucide, MIT). Sem dependência de rede. */
@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24"
         [attr.fill]="filled ? 'currentColor' : 'none'"
         [attr.stroke]="filled ? 'none' : 'currentColor'"
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic">
      @switch (name) {
        @case ('play') { <path d="M7 4v16l13 -8z" /> }
        @case ('pause') { <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> }
        @case ('prev') { <path d="M7 5h2v14H7zM20 5v14L9 12z" /> }
        @case ('next') { <path d="M15 5h2v14h-2zM4 5l11 7L4 19z" /> }
        @case ('search') { <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /> }
        @case ('home') { <path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /> }
        @case ('heart') { <path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.6a5 5 0 0 0 0-6.8z" /> }
        @case ('heart-filled') { <path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.6a5 5 0 0 0 0-6.8z" /> }
        @case ('plus') { <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /> }
        @case ('trash') { <path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M6 6l1 14h10l1-14" /> }
        @case ('list') { <line x1="9" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="9" y1="18" x2="21" y2="18" /><circle cx="4.5" cy="6" r="1.2" /><circle cx="4.5" cy="12" r="1.2" /><circle cx="4.5" cy="18" r="1.2" /> }
        @case ('card') { <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /> }
        @case ('volume') { <path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /> }
        @case ('upload') { <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 9l5-5 5 5" /><line x1="12" y1="4" x2="12" y2="16" /> }
        @case ('music') { <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /> }
        @case ('logout') { <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><line x1="21" y1="12" x2="9" y2="12" /> }
        @case ('check') { <path d="M20 6 9 17l-5-5" /> }
        @case ('x') { <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /> }
        @case ('clock') { <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /> }
        @case ('edit') { <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /> }
        @case ('user') { <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /> }
      }
    </svg>
  `,
  styles: [`:host { display: inline-flex; line-height: 0; } .ic { display: block; }`]
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() size = 20;
  get filled(): boolean { return FILLED.has(this.name); }
}

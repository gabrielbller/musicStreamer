import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlaylistService } from '../services/playlist.service';
import { ToastService } from '../core/toast.service';
import { CoverComponent } from '../shared/cover.component';
import { Playlist } from '../core/models';

@Component({
  selector: 'app-playlists',
  standalone: true,
  imports: [FormsModule, RouterLink, CoverComponent],
  template: `
    <div class="section-head" style="align-items:center">
      <h1>Suas playlists</h1>
    </div>

    <div class="panel create">
      <input class="input" placeholder="Nome da nova playlist" [(ngModel)]="newName"
             (keyup.enter)="create()" />
      <button class="btn btn-primary" (click)="create()" [disabled]="!newName.trim()">Criar</button>
    </div>

    @if (!playlists.length) { <p class="muted" style="margin-top:18px">Você ainda não criou playlists.</p> }

    <div class="grid-cards" style="margin-top:18px">
      @for (p of playlists; track p.id) {
        <div class="card" [routerLink]="['/playlists', p.id]">
          <app-cover [seed]="p.name" [size]="133"></app-cover>
          <div class="card-title">{{ p.name }}</div>
          <div class="card-sub">{{ p.songCount }} música(s)</div>
        </div>
      }
    </div>
  `,
  styles: [`.create { display: flex; gap: 10px; align-items: center; max-width: 560px; }`]
})
export class PlaylistsComponent implements OnInit {
  playlists: Playlist[] = [];
  newName = '';

  constructor(private playlistSvc: PlaylistService, private toast: ToastService) {}

  ngOnInit(): void { this.load(); }

  load(): void { this.playlistSvc.getMine().subscribe((p) => (this.playlists = p)); }

  create(): void {
    const name = this.newName.trim();
    if (!name) return;
    this.playlistSvc.create(name).subscribe(() => {
      this.toast.success(`Playlist "${name}" criada`);
      this.newName = '';
      this.load();
    });
  }
}

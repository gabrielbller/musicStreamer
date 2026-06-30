import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { SearchService } from '../services/search.service';
import { PlaylistService } from '../services/playlist.service';
import { AuthService } from '../core/auth.service';
import { CoverComponent } from '../shared/cover.component';
import { SongListComponent } from '../shared/song-list.component';
import { Band, Playlist, SearchResult } from '../core/models';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [FormsModule, RouterLink, CoverComponent, SongListComponent],
  template: `
    <h1>Buscar</h1>
    <input class="input" style="margin:14px 0 22px; max-width:560px"
           placeholder="O que você quer ouvir? (banda, gênero ou música)"
           [(ngModel)]="term" (ngModelChange)="onType($event)" autofocus />

    @if (loading) { <p class="muted">Buscando…</p> }

    @if (results) {
      @if (results.bands.length) {
        <section class="section">
          <div class="section-head"><h2>Bandas</h2></div>
          <div class="grid-cards">
            @for (b of results.bands; track b.id) {
              <div class="card" [routerLink]="['/bands', b.id]">
                <app-cover [seed]="b.name" [size]="133"></app-cover>
                <div class="card-title">{{ b.name }}</div>
                <div class="card-sub">{{ b.genre }}</div>
              </div>
            }
          </div>
        </section>
      }

      @if (results.songs.length) {
        <section class="section">
          <div class="section-head"><h2>Músicas</h2></div>
          <div class="panel">
            <app-song-list [songs]="results.songs" [playlists]="playlists"></app-song-list>
          </div>
        </section>
      }

      @if (!results.bands.length && !results.songs.length && term.trim()) {
        <p class="muted">Nenhum resultado para "{{ term }}".</p>
      }
    } @else {
      <p class="muted">Digite para buscar. Ex.: <em>rock</em>, <em>Queen</em>, <em>jazz</em>.</p>
    }
  `
})
export class SearchComponent implements OnInit {
  term = '';
  results: SearchResult | null = null;
  loading = false;
  playlists: Playlist[] = [];
  private query$ = new Subject<string>();

  constructor(
    private search: SearchService,
    private playlistSvc: PlaylistService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) this.playlistSvc.getMine().subscribe((p) => (this.playlists = p));

    this.query$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) => {
          this.loading = true;
          return this.search.search(q);
        })
      )
      .subscribe({
        next: (r) => { this.results = r; this.loading = false; },
        error: () => { this.loading = false; }
      });
  }

  onType(value: string): void {
    if (!value.trim()) { this.results = null; return; }
    this.query$.next(value);
  }
}

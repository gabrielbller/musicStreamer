import { Injectable, WritableSignal, effect, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { FavoriteService } from '../services/favorite.service';
import { AuthService } from './auth.service';
import { Song } from './models';

/**
 * Estado global dos favoritos do usuário, para que o coração reflita o estado
 * real (marcado/desmarcado) em qualquer tela e o clique alterne corretamente.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly songMap = signal<Map<number, number>>(new Map()); // songId -> favoriteId
  private readonly bandMap = signal<Map<number, number>>(new Map()); // bandId -> favoriteId

  constructor(private favs: FavoriteService, private auth: AuthService) {
    effect(() => {
      if (this.auth.isLoggedIn()) this.reload();
      else { this.songMap.set(new Map()); this.bandMap.set(new Map()); }
    }, { allowSignalWrites: true });
  }

  reload(): void {
    if (!this.auth.isLoggedIn()) return;
    this.favs.getMine().subscribe((list) => {
      const songs = new Map<number, number>();
      const bands = new Map<number, number>();
      for (const f of list) {
        if (f.type === 'Song' && f.songId) songs.set(f.songId, f.id);
        if (f.type === 'Band' && f.bandId) bands.set(f.bandId, f.id);
      }
      this.songMap.set(songs);
      this.bandMap.set(bands);
    });
  }

  isSongFav(songId: number): boolean { return this.songMap().has(songId); }
  isBandFav(bandId: number): boolean { return this.bandMap().has(bandId); }

  /** Alterna o favorito de uma música. Retorna true se passou a favoritar. */
  toggleSong(song: Song): Observable<boolean> {
    const favId = this.songMap().get(song.id);
    if (favId) {
      return this.favs.remove(favId).pipe(
        tap(() => this.mutate(this.songMap, (m) => m.delete(song.id))),
        map(() => false));
    }
    return this.favs.add('Song', song.id).pipe(
      tap((f) => this.mutate(this.songMap, (m) => m.set(song.id, f.id))),
      map(() => true));
  }

  /** Alterna o favorito de uma banda. Retorna true se passou a favoritar. */
  toggleBand(bandId: number): Observable<boolean> {
    const favId = this.bandMap().get(bandId);
    if (favId) {
      return this.favs.remove(favId).pipe(
        tap(() => this.mutate(this.bandMap, (m) => m.delete(bandId))),
        map(() => false));
    }
    return this.favs.add('Band', bandId).pipe(
      tap((f) => this.mutate(this.bandMap, (m) => m.set(bandId, f.id))),
      map(() => true));
  }

  private mutate(sig: WritableSignal<Map<number, number>>, fn: (m: Map<number, number>) => void): void {
    const copy = new Map(sig());
    fn(copy);
    sig.set(copy);
  }
}

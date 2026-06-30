import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Playlist, PlaylistDetails } from '../core/models';

@Injectable({ providedIn: 'root' })
export class PlaylistService {
  private readonly base = `${environment.apiUrl}/playlists`;
  constructor(private http: HttpClient) {}

  getMine(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(this.base);
  }

  get(id: number): Observable<PlaylistDetails> {
    return this.http.get<PlaylistDetails>(`${this.base}/${id}`);
  }

  create(name: string, description?: string, isPublic = false): Observable<Playlist> {
    return this.http.post<Playlist>(this.base, { name, description, isPublic });
  }

  update(id: number, name: string, description: string, isPublic: boolean): Observable<Playlist> {
    return this.http.put<Playlist>(`${this.base}/${id}`, { name, description, isPublic });
  }

  addSong(playlistId: number, songId: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${playlistId}/songs`, { songId });
  }

  removeSong(playlistId: number, songId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${playlistId}/songs/${songId}`);
  }
}

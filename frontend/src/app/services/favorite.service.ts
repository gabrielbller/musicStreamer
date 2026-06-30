import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Favorite } from '../core/models';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly base = `${environment.apiUrl}/favorites`;
  constructor(private http: HttpClient) {}

  getMine(): Observable<Favorite[]> {
    return this.http.get<Favorite[]>(this.base);
  }

  add(type: 'Song' | 'Band', targetId: number): Observable<Favorite> {
    return this.http.post<Favorite>(this.base, { type, targetId });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}

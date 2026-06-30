import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Song } from '../core/models';

@Injectable({ providedIn: 'root' })
export class ImportService {
  private readonly base = `${environment.apiUrl}/songs`;
  constructor(private http: HttpClient) {}

  import(form: FormData): Observable<Song> {
    return this.http.post<Song>(`${this.base}/import`, form);
  }
}

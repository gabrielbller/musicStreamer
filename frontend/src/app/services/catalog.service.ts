import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Band, BandDetails } from '../core/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly base = `${environment.apiUrl}/bands`;
  constructor(private http: HttpClient) {}

  getBands(): Observable<Band[]> {
    return this.http.get<Band[]>(this.base);
  }

  getBand(id: number): Observable<BandDetails> {
    return this.http.get<BandDetails>(`${this.base}/${id}`);
  }
}

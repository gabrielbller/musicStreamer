import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { SearchResult } from '../core/models';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly base = `${environment.apiUrl}/search`;
  constructor(private http: HttpClient) {}

  search(term: string): Observable<SearchResult> {
    const params = new HttpParams().set('q', term);
    return this.http.get<SearchResult>(this.base, { params });
  }
}

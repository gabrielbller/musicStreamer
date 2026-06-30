import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Transaction } from '../core/models';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly base = `${environment.apiUrl}/transactions`;
  constructor(private http: HttpClient) {}

  authorize(merchant: string, amount: number, subscriptionId?: number): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.base}/authorize`, { merchant, amount, subscriptionId });
  }

  getMine(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.base);
  }
}

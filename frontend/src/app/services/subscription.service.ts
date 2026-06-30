import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Plan, Subscription } from '../core/models';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly base = `${environment.apiUrl}/subscriptions`;
  constructor(private http: HttpClient) {}

  getPlans(): Observable<Plan[]> {
    return this.http.get<Plan[]>(`${this.base}/plans`);
  }

  getMine(): Observable<Subscription> {
    return this.http.get<Subscription>(`${this.base}/me`);
  }

  subscribe(planId: number): Observable<Subscription> {
    return this.http.post<Subscription>(this.base, { planId });
  }
}

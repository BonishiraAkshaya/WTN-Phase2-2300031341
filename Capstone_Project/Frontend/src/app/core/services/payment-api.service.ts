import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaymentMethod, PaymentResponse } from '../models/order.models';

@Injectable({ providedIn: 'root' })
export class PaymentApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/payments`;

  initiate(orderId: number, paymentMethod: PaymentMethod, idempotencyKey: string): Observable<PaymentResponse> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<PaymentResponse>(`${this.base}/initiate`, { orderId, paymentMethod }, { headers });
  }

  confirm(paymentId: number, outcome: 'SUCCESS' | 'FAILED', failureReason?: string): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.base}/${paymentId}/confirm`, { outcome, failureReason });
  }

  getByOrder(orderId: number): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.base}/order/${orderId}`);
  }

  listMine(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.base}/mine`);
  }

  listAllAdmin(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.base}/admin`);
  }
}

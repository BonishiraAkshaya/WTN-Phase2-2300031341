import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartResponse, FarmerSalesReport, OrderResponse } from '../models/order.models';

@Injectable({ providedIn: 'root' })
export class OrderApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;
  readonly cartCount = signal(0);

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(`${this.base}/cart`).pipe(
      tap((c) => this.cartCount.set(c.totalUnits ?? c.items.length))
    );
  }

  addToCart(productId: number, quantity: number): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.base}/cart/items`, { productId, quantity }).pipe(
      tap((c) => this.cartCount.set(c.totalUnits ?? c.items.length))
    );
  }

  updateCartQty(productId: number, quantity: number): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${this.base}/cart/items/${productId}`, { quantity }).pipe(
      tap((c) => this.cartCount.set(c.totalUnits ?? c.items.length))
    );
  }

  removeCartItem(productId: number): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.base}/cart/items/${productId}`).pipe(
      tap((c) => this.cartCount.set(c.totalUnits ?? c.items.length))
    );
  }

  placeOrder(shippingAddress: string, notes: string | undefined, idempotencyKey: string): Observable<OrderResponse> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<OrderResponse>(`${this.base}/orders`, { shippingAddress, notes }, { headers }).pipe(
      tap(() => this.cartCount.set(0))
    );
  }

  listMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.base}/orders/mine`);
  }

  getOrder(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.base}/orders/${id}`);
  }

  cancelOrder(id: number, reason?: string): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.base}/orders/${id}/cancel`, { reason });
  }

  listFarmerOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.base}/orders/farmer`);
  }

  updateFarmerOrderStatus(orderId: number, status: string, reason?: string): Observable<OrderResponse> {
    return this.http.patch<OrderResponse>(`${this.base}/orders/farmer/${orderId}/status`, { status, reason });
  }

  getFarmerSalesReport(): Observable<FarmerSalesReport> {
    return this.http.get<FarmerSalesReport>(`${this.base}/orders/farmer/reports/sales`);
  }

  listAllAdmin(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.base}/orders/admin`);
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InventoryItem, StockMovement } from '../models/catalog.models';

@Injectable({ providedIn: 'root' })
export class InventoryApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/inventory`;

  getByProduct(productId: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.base}/product/${productId}`);
  }

  getBatchAvailability(productIds: number[]): Observable<InventoryItem[]> {
    const params = new HttpParams().set('productIds', productIds.join(','));
    return this.http.get<InventoryItem[]>(`${this.base}/availability`, { params });
  }

  listMine(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`${this.base}/mine`);
  }

  listLowStock(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`${this.base}/mine/low-stock`);
  }

  updateStock(
    productId: number,
    payload: { availableQty: number; lowStockThreshold?: number; note?: string }
  ): Observable<InventoryItem> {
    return this.http.put<InventoryItem>(`${this.base}/product/${productId}`, payload);
  }

  getMovements(productId: number): Observable<StockMovement[]> {
    return this.http.get<StockMovement[]>(`${this.base}/product/${productId}/movements`);
  }
}

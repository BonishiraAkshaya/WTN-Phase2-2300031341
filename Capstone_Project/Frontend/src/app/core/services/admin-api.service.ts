import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CustomerProfile, FarmerProfile, UserSummary } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  listUsers(): Observable<UserSummary[]> {
    return this.http.get<UserSummary[]>(`${this.base}/auth/admin/users`);
  }

  updateUserStatus(userId: number, enabled: boolean): Observable<UserSummary> {
    return this.http.patch<UserSummary>(`${this.base}/auth/admin/users/${userId}/status`, { enabled });
  }

  listCustomers(): Observable<CustomerProfile[]> {
    return this.http.get<CustomerProfile[]>(`${this.base}/users/admin/customers`);
  }

  listFarmers(status?: string): Observable<FarmerProfile[]> {
    let params = new HttpParams();
    if (status && status !== 'ALL') {
      params = params.set('status', status);
    }
    return this.http.get<FarmerProfile[]>(`${this.base}/farmers/admin`, { params });
  }

  updateFarmerVerification(
    farmerId: number,
    status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED',
    reason?: string
  ): Observable<FarmerProfile> {
    return this.http.patch<FarmerProfile>(`${this.base}/farmers/admin/${farmerId}/verification`, {
      status,
      reason: reason?.trim() || undefined
    });
  }
}

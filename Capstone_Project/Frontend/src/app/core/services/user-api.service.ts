import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Address, AddressPayload, CustomerProfile } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/users`;

  getMyProfile(): Observable<CustomerProfile> {
    return this.http.get<CustomerProfile>(`${this.base}/me`);
  }

  updateMyProfile(payload: { fullName: string; phone?: string; preferredCategories?: string }): Observable<CustomerProfile> {
    return this.http.put<CustomerProfile>(`${this.base}/me`, payload);
  }

  listAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.base}/me/addresses`);
  }

  createAddress(payload: AddressPayload): Observable<Address> {
    return this.http.post<Address>(`${this.base}/me/addresses`, payload);
  }

  updateAddress(id: number, payload: AddressPayload): Observable<Address> {
    return this.http.put<Address>(`${this.base}/me/addresses/${id}`, payload);
  }

  deleteAddress(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/me/addresses/${id}`);
  }
}

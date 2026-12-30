import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FarmerProfile, PublicFarmerCard, UpdateFarmerPayload } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class FarmerApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/farmers`;

  getMyProfile(): Observable<FarmerProfile> {
    return this.http.get<FarmerProfile>(`${this.base}/me`);
  }

  updateMyProfile(payload: UpdateFarmerPayload): Observable<FarmerProfile> {
    return this.http.put<FarmerProfile>(`${this.base}/me`, payload);
  }

  getPublicProfile(id: number): Observable<PublicFarmerCard> {
    return this.http.get<PublicFarmerCard>(`${this.base}/${id}/public`);
  }
}

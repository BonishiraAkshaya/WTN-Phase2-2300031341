import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserRole,
  UserSummary
} from '../models/api.models';

const ACCESS_TOKEN_KEY = 'agri_access_token';
const REFRESH_TOKEN_KEY = 'agri_refresh_token';
const USER_KEY = 'agri_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiBase = `${environment.apiBaseUrl}/auth`;

  private readonly _user = signal<UserSummary | null>(this.readStoredUser());
  private readonly _sessionNotice = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly sessionNotice = this._sessionNotice.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null && this.getAccessToken() !== null);
  readonly role = computed<UserRole | null>(() => this._user()?.role ?? null);

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiBase}/register`, payload).pipe(
      tap(() => {
        this.clearLocalSession();
        this._sessionNotice.set('Account created successfully. Please sign in with your credentials.');
      })
    );
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiBase}/login`, payload).pipe(
      tap((res) => {
        this._sessionNotice.set(null);
        this.persistSession(res);
      })
    );
  }

  refreshAccessToken(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available.'));
    }
    return this.http.post<AuthResponse>(`${this.apiBase}/refresh`, { refreshToken }).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  fetchCurrentUser(): Observable<UserSummary> {
    return this.http.get<UserSummary>(`${this.apiBase}/me`).pipe(
      tap((u) => {
        this._user.set(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      })
    );
  }

  logout(
    reason?: string,
    redirectTo = '/auth/login',
    queryParams?: Record<string, string>
  ): void {
    const token = this.getAccessToken();
    if (token) {
      this.http.post(`${this.apiBase}/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      }).pipe(catchError(() => of(null))).subscribe();
    }
    this.clearLocalSession();
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('agri_logout_sync', String(Date.now()));
    }
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('agriconnect_session');
      ch.postMessage({ type: 'LOGOUT' });
      ch.close();
    }
    if (reason) {
      this._sessionNotice.set(reason);
    }
    this.router.navigate([redirectTo], queryParams ? { queryParams } : undefined);
  }

  setSessionNotice(notice: string | null): void {
    this._sessionNotice.set(notice);
  }

  clearSessionNotice(): void {
    this._sessionNotice.set(null);
  }

  clearLocalSession(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('agri_last_activity');
    this._user.set(null);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  isTokenExpired(token: string): boolean {
    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return true;
      const decoded = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')));
      if (!decoded.exp) return false;
      return Date.now() >= decoded.exp * 1000 - 15000;
    } catch {
      return true;
    }
  }

  getHomeRouteForRole(role: UserRole | null | undefined): string {
    switch (role) {
      case 'CUSTOMER':
        return '/shop/browse';
      case 'FARMER':
        return '/farmer/overview';
      case 'ADMIN':
        return '/admin/farmers';
      default:
        return '/';
    }
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._user.set(res.user);
  }

  private readStoredUser(): UserSummary | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  }
}

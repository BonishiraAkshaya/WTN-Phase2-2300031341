import { DestroyRef, Injectable, NgZone, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const LAST_ACTIVITY_KEY = 'agri_last_activity';
const LOGOUT_SYNC_KEY = 'agri_logout_sync';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  readonly registerPrompt = signal<{ role: 'CUSTOMER' | 'FARMER' } | null>(null);

  private lastActivityMs = Date.now();
  private lastThrottleMs = 0;
  private tickHandle: ReturnType<typeof setInterval> | null = null;
  private channel: BroadcastChannel | null = null;

  constructor() {
    this.initCrossTabSync();
    this.initActivityListeners();

    effect(() => {
      if (this.auth.isAuthenticated()) {
        this.resetActivity(true);
        this.startTicker();
      } else {
        this.stopTicker();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.stopTicker();
      this.channel?.close();
    });
  }

  signOutNow(reason = 'You have been signed out.'): void {
    this.registerPrompt.set(null);
    this.auth.logout(reason);
  }

  promptRegister(event: Event, role: 'CUSTOMER' | 'FARMER'): boolean {
    if (!this.auth.isAuthenticated()) {
      return false;
    }
    event.preventDefault();
    this.registerPrompt.set({ role });
    return true;
  }

  continueExistingAccount(): void {
    this.registerPrompt.set(null);
    this.router.navigate([this.auth.getHomeRouteForRole(this.auth.role())]);
  }

  signOutAndRegister(): void {
    const prompt = this.registerPrompt();
    this.registerPrompt.set(null);
    const queryParams = prompt?.role === 'FARMER' ? { role: 'FARMER' } : undefined;
    this.auth.logout(undefined, '/auth/register', queryParams);
  }

  closeRegisterPrompt(): void {
    this.registerPrompt.set(null);
  }

  private initActivityListeners(): void {
    if (typeof window === 'undefined') return;
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    const onActivity = () => {
      if (!this.auth.isAuthenticated()) {
        return;
      }
      const now = Date.now();
      if (now - this.lastThrottleMs < 1000) {
        return;
      }
      this.lastThrottleMs = now;
      this.resetActivity(true);
    };

    this.zone.runOutsideAngular(() => {
      for (const evt of events) {
        window.addEventListener(evt, onActivity, { passive: true });
      }
      this.destroyRef.onDestroy(() => {
        for (const evt of events) {
          window.removeEventListener(evt, onActivity);
        }
      });
    });
  }

  private initCrossTabSync(): void {
    if (typeof window === 'undefined') return;

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('agriconnect_session');
      this.channel.onmessage = (msg) => {
        this.zone.run(() => this.handleSyncMessage(msg.data));
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === LOGOUT_SYNC_KEY && e.newValue) {
        this.zone.run(() => this.handleRemoteLogout());
      } else if (e.key === LAST_ACTIVITY_KEY && e.newValue) {
        const ts = Number(e.newValue);
        if (Number.isFinite(ts) && ts > this.lastActivityMs) {
          this.lastActivityMs = ts;
        }
      } else if (e.key === 'agri_access_token' && e.newValue === null && this.auth.user() !== null) {
        this.zone.run(() => this.handleRemoteLogout());
      }
    };
    window.addEventListener('storage', onStorage);
    this.destroyRef.onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  private handleSyncMessage(data: { type?: string; ts?: number } | null): void {
    if (!data) return;
    if (data.type === 'LOGOUT') {
      this.handleRemoteLogout();
    } else if (data.type === 'ACTIVITY' && typeof data.ts === 'number') {
      if (data.ts > this.lastActivityMs) {
        this.lastActivityMs = data.ts;
      }
    }
  }

  private handleRemoteLogout(): void {
    if (!this.auth.user() && !this.auth.getAccessToken()) return;
    this.registerPrompt.set(null);
    this.auth.clearLocalSession();
    this.auth.setSessionNotice('You were signed out in another tab. Please sign in again.');
    this.router.navigate(['/auth/login']);
  }

  private resetActivity(broadcast: boolean): void {
    const now = Date.now();
    this.lastActivityMs = now;
    if (broadcast && typeof localStorage !== 'undefined') {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
      this.channel?.postMessage({ type: 'ACTIVITY', ts: now });
    }
  }

  private startTicker(): void {
    this.stopTicker();
    this.zone.runOutsideAngular(() => {
      this.tickHandle = setInterval(() => {
        if (!this.auth.isAuthenticated()) return;
        const elapsed = Date.now() - this.lastActivityMs;
        if (elapsed >= INACTIVITY_TIMEOUT_MS) {
          this.zone.run(() => {
            this.auth.logout('Your session has expired due to inactivity. Please sign in again.');
          });
        }
      }, 1000);
    });
  }

  private stopTicker(): void {
    if (this.tickHandle !== null) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
  }
}

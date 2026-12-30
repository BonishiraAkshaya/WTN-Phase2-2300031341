import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NotificationItem } from '../models/order.models';

@Injectable({ providedIn: 'root' })
export class NotificationApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/notifications`;
  readonly unreadCountSignal = signal(0);

  listMine(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(`${this.base}/mine`).pipe(
      tap((list) => this.unreadCountSignal.set(list.filter((n) => !n.read).length))
    );
  }

  unreadCount(): Observable<{ unreadCount: number }> {
    return this.http.get<{ unreadCount: number }>(`${this.base}/mine/unread-count`).pipe(
      tap((res) => this.unreadCountSignal.set(res.unreadCount ?? 0))
    );
  }

  markRead(id: number): Observable<NotificationItem> {
    return this.http.patch<NotificationItem>(`${this.base}/${id}/read`, {}).pipe(
      tap(() => this.unreadCountSignal.update((c) => Math.max(0, c - 1)))
    );
  }

  markAllRead(): Observable<{ updated: number }> {
    return this.http.patch<{ updated: number }>(`${this.base}/mine/read-all`, {}).pipe(
      tap(() => this.unreadCountSignal.set(0))
    );
  }

  deleteNotification(id: number, wasUnread: boolean): Observable<{ deleted: number }> {
    return this.http.delete<{ deleted: number }>(`${this.base}/${id}`).pipe(
      tap(() => {
        if (wasUnread) {
          this.unreadCountSignal.update((c) => Math.max(0, c - 1));
        }
      })
    );
  }

  clearAll(): Observable<{ deleted: number }> {
    return this.http.delete<{ deleted: number }>(`${this.base}/mine`).pipe(
      tap(() => this.unreadCountSignal.set(0))
    );
  }
}

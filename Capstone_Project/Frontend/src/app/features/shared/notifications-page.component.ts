import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NotificationApiService } from '../../core/services/notification-api.service';
import { NotificationItem } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { formatCurrencyText, formatStatusLabel } from '../../core/utils/format-label.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'agri-notifications-page',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatSnackBarModule, LoadingStateComponent, EmptyStateComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Event Inbox</span>
        <h1>Notifications</h1>
        <p class="sub">Real-time order, payment, delivery, and low-stock alerts.</p>
      </div>
      @if (items().length > 0) {
        <div class="head-actions">
          <button type="button" class="btn-link-outline" [disabled]="clearing()" (click)="markAll()">Mark All Read</button>
          <button type="button" class="btn-danger-solid" [disabled]="clearing()" (click)="confirmClearAll.set(true)">
            {{ clearing() ? 'Clearing…' : 'Clear All' }}
          </button>
        </div>
      }
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading notifications…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (items().length === 0) {
      <agri-empty-state
        icon="notifications_none"
        title="No notifications yet"
        description="Notifications appear here automatically when orders, payments, or stock alerts occur."
      ></agri-empty-state>
    } @else {
      <div class="notif-list">
        @for (n of items(); track n.id) {
          <article class="surface-panel notif-card" [class.unread]="!n.read">
            <div class="notif-main">
              <div class="notif-top">
                <span class="n-type">{{ formatType(n.type) }}</span>
                <span class="n-time">{{ n.createdAt | date:'medium' }}</span>
              </div>
              <h3 class="notif-title">{{ formatText(n.title) }}</h3>
              <p>{{ formatText(n.message) }}</p>
            </div>
            <div class="notif-actions">
              @if (!n.read) {
                <button type="button" class="btn-link-olive btn-xs" (click)="markRead(n)">Mark Read</button>
              }
              <button
                type="button"
                class="icon-del-btn"
                [disabled]="deletingId() === n.id"
                (click)="deleteOne(n)"
                aria-label="Delete notification"
                title="Delete notification"
              >
                <span class="material-symbols-outlined">delete</span>
              </button>
            </div>
          </article>
        }
      </div>
    }

    @if (confirmClearAll()) {
      <div class="confirm-backdrop" role="dialog" aria-modal="true" aria-labelledby="clear-notif-title">
        <div class="surface-panel confirm-modal">
          <span class="eyebrow">Confirm Action</span>
          <h2 id="clear-notif-title">Clear All Notifications?</h2>
          <p class="modal-copy">
            This will permanently remove all {{ items().length }} notification(s) from your inbox.
            Your order history, payment records, and inventory records will not be affected.
          </p>
          <div class="modal-actions">
            <button type="button" class="btn-link-outline" [disabled]="clearing()" (click)="confirmClearAll.set(false)">Cancel</button>
            <button type="button" class="btn-danger-solid" [disabled]="clearing()" (click)="clearAllConfirmed()">
              {{ clearing() ? 'Clearing…' : 'Clear All' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    .head-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .notif-list { display: grid; gap: 0.75rem; }
    .notif-card { padding: 1.15rem 1.35rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
    .notif-card.unread { border-left: 4px solid var(--agri-olive); background: #fdfcf7; }
    .notif-main { display: grid; gap: 0.25rem; }
    .notif-top { display: flex; gap: 0.65rem; align-items: center; }
    .n-type { font-size: 0.74rem; font-weight: 700; color: var(--agri-terracotta); }
    .n-time { font-size: 0.78rem; color: var(--agri-muted); }
    .notif-card h3.notif-title { font-family: var(--font-sans); font-size: 1.02rem; font-weight: 700; }
    .notif-card p { font-size: 0.9rem; color: var(--agri-muted); }
    .notif-actions { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; white-space: nowrap; }
    .icon-del-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 4px;
      border: 1px solid var(--agri-border);
      background: var(--agri-surface);
      color: var(--agri-muted);
      cursor: pointer;
    }
    .icon-del-btn:hover:not(:disabled) {
      color: var(--status-rejected-ink);
      border-color: #e3b9a8;
      background: var(--status-rejected-bg);
    }
    .icon-del-btn .material-symbols-outlined { font-size: 18px; }
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2000;
      background: rgba(37, 42, 36, 0.56);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .confirm-modal {
      width: 100%;
      max-width: 440px;
      padding: 1.75rem;
      display: grid;
      gap: 0.75rem;
      background: var(--agri-surface);
      box-shadow: var(--shadow-popover);
    }
    .confirm-modal h2 { font-size: 1.4rem; margin: 0; }
    .modal-copy { font-size: 0.92rem; color: var(--agri-charcoal); line-height: 1.5; margin: 0; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 0.35rem; }
  `]
})
export class NotificationsPageComponent implements OnInit {
  private readonly api = inject(NotificationApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly items = signal<NotificationItem[]>([]);
  readonly deletingId = signal<number | null>(null);
  readonly clearing = signal(false);
  readonly confirmClearAll = signal(false);

  formatType(type: string): string {
    return formatStatusLabel(type);
  }

  formatText(text: string): string {
    return formatCurrencyText(text);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.listMine().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  markRead(n: NotificationItem): void {
    this.api.markRead(n.id).subscribe({
      next: (updated) => {
        this.items.update((list) => list.map((x) => (x.id === n.id ? updated : x)));
      },
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 3000 })
    });
  }

  markAll(): void {
    this.api.markAllRead().subscribe({
      next: () => {
        this.items.update((list) => list.map((x) => ({ ...x, read: true })));
        this.snackBar.open('All notifications marked read.', 'Close', { duration: 2500 });
      },
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 3000 })
    });
  }

  deleteOne(n: NotificationItem): void {
    this.deletingId.set(n.id);
    this.api.deleteNotification(n.id, !n.read).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.items.update((list) => list.filter((x) => x.id !== n.id));
        this.snackBar.open('Notification deleted.', 'Close', { duration: 2500 });
      },
      error: (err) => {
        this.deletingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 3000 });
      }
    });
  }

  clearAllConfirmed(): void {
    this.clearing.set(true);
    this.api.clearAll().subscribe({
      next: () => {
        this.clearing.set(false);
        this.confirmClearAll.set(false);
        this.items.set([]);
        this.snackBar.open('All notifications cleared.', 'Close', { duration: 2500 });
      },
      error: (err) => {
        this.clearing.set(false);
        this.confirmClearAll.set(false);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 3000 });
      }
    });
  }
}

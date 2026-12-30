import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AuthService } from '../../core/services/auth.service';
import { UserSummary } from '../../core/models/api.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-admin-users-page',
  standalone: true,
  imports: [DatePipe, MatTableModule, MatSnackBarModule, LoadingStateComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Administration</span>
        <h1>User Accounts</h1>
        <p class="sub">Inspect registered accounts across Customer, Farmer, and Admin roles.</p>
      </div>
      <div class="filter-tabs" role="tablist" aria-label="Filter users by role">
        @for (role of roles; track role) {
          <button
            type="button"
            class="tab-btn"
            [class.active]="roleFilter() === role"
            (click)="roleFilter.set(role)"
          >
            {{ role }}
          </button>
        }
      </div>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading user accounts…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="filteredUsers()" class="admin-table">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let u" class="mono">#{{ u.id }}</td>
          </ng-container>

          <ng-container matColumnDef="user">
            <th mat-header-cell *matHeaderCellDef>Name &amp; Email</th>
            <td mat-cell *matCellDef="let u">
              <div class="user-cell">
                <strong>{{ u.fullName }}</strong>
                <span class="mono">{{ u.email }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>Role</th>
            <td mat-cell *matCellDef="let u">
              <agri-status-badge [status]="u.role"></agri-status-badge>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Account Status</th>
            <td mat-cell *matCellDef="let u">
              <agri-status-badge [status]="u.enabled ? 'ENABLED' : 'DISABLED'"></agri-status-badge>
            </td>
          </ng-container>

          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef>Created</th>
            <td mat-cell *matCellDef="let u" class="mono">{{ u.createdAt | date:'mediumDate' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let u">
              @if (u.id === auth.user()?.id) {
                <span class="self-note mono">Current Admin</span>
              } @else {
                <button
                  type="button"
                  [class]="u.enabled ? 'btn-danger-solid btn-xs' : 'btn-link-olive btn-xs'"
                  [disabled]="actingId() === u.id"
                  (click)="toggleStatus(u)"
                >
                  {{ actingId() === u.id ? 'Updating…' : (u.enabled ? 'Disable' : 'Enable') }}
                </button>
              }
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </section>
    }
  `,
  styles: [`
    .page-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    h1 { font-size: 1.9rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .filter-tabs { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .tab-btn {
      padding: 0.42rem 0.78rem;
      border: 1px solid var(--agri-border-strong);
      border-radius: 4px;
      background: var(--agri-surface);
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--agri-muted);
      cursor: pointer;
    }
    .tab-btn.active {
      background: var(--agri-olive);
      border-color: var(--agri-olive);
      color: #ffffff;
    }
    .admin-table { width: 100%; }
    .user-cell { display: flex; flex-direction: column; gap: 0.15rem; padding: 0.55rem 0; }
    .user-cell span { font-size: 0.8rem; color: var(--agri-muted); }
    .self-note { font-size: 0.75rem; color: var(--agri-muted); }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
  `]
})
export class AdminUsersPageComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly snackBar = inject(MatSnackBar);
  readonly auth = inject(AuthService);

  readonly roles = ['ALL', 'CUSTOMER', 'FARMER', 'ADMIN'];
  readonly displayedColumns = ['id', 'user', 'role', 'status', 'createdAt', 'actions'];

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly actingId = signal<number | null>(null);
  readonly roleFilter = signal('ALL');
  readonly users = signal<UserSummary[]>([]);

  readonly filteredUsers = computed(() => {
    const f = this.roleFilter();
    return f === 'ALL' ? this.users() : this.users().filter((u) => u.role === f);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.adminApi.listUsers().subscribe({
      next: (list) => {
        this.users.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  toggleStatus(u: UserSummary): void {
    this.actingId.set(u.id);
    this.adminApi.updateUserStatus(u.id, !u.enabled).subscribe({
      next: () => {
        this.actingId.set(null);
        this.snackBar.open(`Account ${u.email} ${!u.enabled ? 'enabled' : 'disabled'}.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.actingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminApiService } from '../../core/services/admin-api.service';
import { FarmerProfile } from '../../core/models/api.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-admin-farmers-page',
  standalone: true,
  imports: [
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Administration</span>
        <h1>Farmer Verification Queue</h1>
        <p class="sub">Review farm submissions and approve or reject grower accounts.</p>
      </div>
      <div class="filter-tabs" role="tablist" aria-label="Filter farmers by status">
        @for (tab of tabs; track tab) {
          <button
            type="button"
            class="tab-btn"
            [class.active]="selectedFilter() === tab"
            (click)="setFilter(tab)"
          >
            {{ tab }}
          </button>
        }
      </div>
    </div>

    @if (pendingActionFarmer()) {
      <section class="surface-panel reason-box">
        <div>
          <h3>{{ pendingActionType() === 'REJECTED' ? 'Reject' : 'Suspend' }} {{ pendingActionFarmer()!.farmName }}</h3>
          <p class="sub">Provide a clear reason recorded for the farmer and audit trail.</p>
        </div>
        <div class="reason-row">
          <input
            type="text"
            class="reason-input"
            [(ngModel)]="reasonText"
            placeholder="Reason (required, e.g., Incomplete district or contact details)"
          />
          <button
            type="button"
            class="btn-danger-solid"
            [disabled]="actingId() !== null || !reasonText.trim()"
            (click)="confirmReasonAction()"
          >
            Confirm {{ pendingActionType() }}
          </button>
          <button type="button" class="btn-link-outline btn-xs" (click)="cancelReasonAction()">Cancel</button>
        </div>
      </section>
    }

    @if (loading()) {
      <agri-loading-state message="Loading farmer verification records…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (farmers().length === 0) {
      <agri-empty-state
        icon="verified_user"
        title="No farmers match this filter"
        description="Switch status filters above to inspect other farmer profiles."
      ></agri-empty-state>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="farmers()" class="admin-table">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let f" class="mono">#{{ f.id }}</td>
          </ng-container>

          <ng-container matColumnDef="farmName">
            <th mat-header-cell *matHeaderCellDef>Farm &amp; Owner</th>
            <td mat-cell *matCellDef="let f">
              <div class="farm-cell">
                <strong>{{ f.farmName }}</strong>
                <span>{{ f.ownerName }} · <span class="mono">{{ f.email }}</span></span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="location">
            <th mat-header-cell *matHeaderCellDef>Location</th>
            <td mat-cell *matCellDef="let f">
              {{ f.district || '—' }}{{ f.district && f.state ? ', ' : '' }}{{ f.state || '' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let f">
              <agri-status-badge [status]="f.verificationStatus"></agri-status-badge>
              @if (f.rejectionReason) {
                <div class="reason-note">{{ f.rejectionReason }}</div>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let f">
              <div class="action-row">
                @if (f.verificationStatus !== 'VERIFIED') {
                  <button
                    type="button"
                    class="btn-link-olive btn-xs"
                    [disabled]="actingId() === f.id"
                    (click)="approve(f)"
                  >
                    {{ actingId() === f.id ? 'Updating…' : 'Approve' }}
                  </button>
                }
                @if (f.verificationStatus !== 'REJECTED') {
                  <button
                    type="button"
                    class="btn-danger-solid btn-xs"
                    [disabled]="actingId() === f.id"
                    (click)="startReasonAction(f, 'REJECTED')"
                  >
                    Reject
                  </button>
                }
                @if (f.verificationStatus === 'VERIFIED') {
                  <button
                    type="button"
                    class="btn-link-outline btn-xs"
                    [disabled]="actingId() === f.id"
                    (click)="startReasonAction(f, 'SUSPENDED')"
                  >
                    Suspend
                  </button>
                }
              </div>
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
    .filter-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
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
    .reason-box {
      padding: 1.25rem;
      margin-bottom: 1.25rem;
      border-left: 4px solid var(--agri-terracotta);
    }
    .reason-box h3 { font-size: 1.08rem; margin-bottom: 0.2rem; }
    .reason-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: 0.85rem;
    }
    .reason-input {
      flex: 1;
      min-width: 240px;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--agri-border-strong);
      border-radius: 4px;
      font-family: var(--font-sans);
      font-size: 0.9rem;
    }
    .admin-table { width: 100%; }
    .farm-cell { display: flex; flex-direction: column; gap: 0.15rem; padding: 0.55rem 0; }
    .farm-cell span { font-size: 0.82rem; color: var(--agri-muted); }
    .reason-note { font-size: 0.78rem; color: var(--status-rejected-ink); margin-top: 0.25rem; }
    .action-row { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
  `]
})
export class AdminFarmersPageComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly tabs = ['ALL', 'PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'];
  readonly displayedColumns = ['id', 'farmName', 'location', 'status', 'actions'];

  readonly selectedFilter = signal('ALL');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly actingId = signal<number | null>(null);
  readonly farmers = signal<FarmerProfile[]>([]);

  readonly pendingActionFarmer = signal<FarmerProfile | null>(null);
  readonly pendingActionType = signal<'REJECTED' | 'SUSPENDED'>('REJECTED');
  reasonText = '';

  ngOnInit(): void {
    this.load();
  }

  setFilter(tab: string): void {
    this.selectedFilter.set(tab);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.adminApi.listFarmers(this.selectedFilter()).subscribe({
      next: (list) => {
        this.farmers.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  approve(f: FarmerProfile): void {
    this.actingId.set(f.id);
    this.adminApi.updateFarmerVerification(f.id, 'VERIFIED').subscribe({
      next: () => {
        this.actingId.set(null);
        this.snackBar.open(`${f.farmName} approved (VERIFIED).`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.actingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  startReasonAction(f: FarmerProfile, type: 'REJECTED' | 'SUSPENDED'): void {
    this.pendingActionFarmer.set(f);
    this.pendingActionType.set(type);
    this.reasonText = '';
  }

  cancelReasonAction(): void {
    this.pendingActionFarmer.set(null);
    this.reasonText = '';
  }

  confirmReasonAction(): void {
    const target = this.pendingActionFarmer();
    if (!target || !this.reasonText.trim()) return;
    const action = this.pendingActionType();
    this.actingId.set(target.id);

    this.adminApi.updateFarmerVerification(target.id, action, this.reasonText.trim()).subscribe({
      next: () => {
        this.actingId.set(null);
        this.pendingActionFarmer.set(null);
        this.reasonText = '';
        this.snackBar.open(`${target.farmName} marked ${action}.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.actingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }
}

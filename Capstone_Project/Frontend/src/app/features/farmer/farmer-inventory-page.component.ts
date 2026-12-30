import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { InventoryApiService } from '../../core/services/inventory-api.service';
import { InventoryItem, StockMovement } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-farmer-inventory-page',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    MatTableModule,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Warehouse Control</span>
        <h1>Inventory &amp; Stock Alerts</h1>
        <p class="sub">Adjust available quantities, manage thresholds, and audit stock movements.</p>
      </div>
      <div class="filter-tabs">
        <button type="button" class="tab-btn" [class.active]="!lowStockOnly()" (click)="setMode(false)">
          All Stock
        </button>
        <button type="button" class="tab-btn" [class.active]="lowStockOnly()" (click)="setMode(true)">
          Low Stock Only
        </button>
      </div>
    </div>

    @if (editingItem()) {
      <section class="surface-panel edit-box">
        <h3>Update Stock — {{ editingItem()!.productName }}</h3>
        <div class="edit-row">
          <label>
            <span>Available Qty</span>
            <input type="number" min="0" [(ngModel)]="editQty" class="num-input" />
          </label>
          <label>
            <span>Low-Stock Threshold</span>
            <input type="number" min="1" [(ngModel)]="editThreshold" class="num-input" />
          </label>
          <label class="note-label">
            <span>Note</span>
            <input type="text" [(ngModel)]="editNote" placeholder="e.g., Fresh morning harvest" class="note-input" />
          </label>
          <button type="button" class="btn-link-olive btn-xs" [disabled]="saving()" (click)="saveStock()">
            {{ saving() ? 'Saving…' : 'Save Stock' }}
          </button>
          <button type="button" class="btn-link-outline btn-xs" (click)="editingItem.set(null)">Cancel</button>
        </div>
      </section>
    }

    @if (movementsProduct()) {
      <section class="surface-panel mov-box">
        <div class="mov-head">
          <h3>Stock Movements — {{ movementsProduct()!.productName }}</h3>
          <button type="button" class="btn-link-outline btn-xs" (click)="movementsProduct.set(null)">Close</button>
        </div>
        @if (movements().length === 0) {
          <p class="sub">No movements recorded yet.</p>
        } @else {
          <div class="mov-list">
            @for (m of movements(); track m.id) {
              <div class="mov-row">
                <span class="mono mov-type">{{ m.movementType }}</span>
                <span class="mono mov-delta">{{ m.quantityDelta >= 0 ? '+' + m.quantityDelta : m.quantityDelta }}</span>
                <span class="mov-note">{{ m.note || m.referenceId }}</span>
                <span class="mono mov-date">{{ m.createdAt | date:'short' }}</span>
              </div>
            }
          </div>
        }
      </section>
    }

    @if (loading()) {
      <agri-loading-state message="Loading inventory levels…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (items().length === 0) {
      <agri-empty-state
        icon="warehouse"
        [title]="lowStockOnly() ? 'No low-stock alerts' : 'No inventory items yet'"
        [description]="lowStockOnly() ? 'All active listings are above their alert thresholds.' : 'Create a product in My Products to initialize its inventory record.'"
      ></agri-empty-state>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="items()" class="data-table">
          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Product</th>
            <td mat-cell *matCellDef="let i">
              <strong>{{ i.productName }}</strong>
              <div class="mono sub-id">Product #{{ i.productId }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="available">
            <th mat-header-cell *matHeaderCellDef>Available</th>
            <td mat-cell *matCellDef="let i" class="mono">{{ i.availableQty }}</td>
          </ng-container>

          <ng-container matColumnDef="reserved">
            <th mat-header-cell *matHeaderCellDef>Reserved</th>
            <td mat-cell *matCellDef="let i" class="mono">{{ i.reservedQty }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Health</th>
            <td mat-cell *matCellDef="let i">
              <agri-status-badge
                [status]="!i.inStock ? 'REJECTED' : (i.lowStock ? 'PENDING' : 'VERIFIED')"
                [label]="!i.inStock ? 'OUT OF STOCK' : (i.lowStock ? 'LOW STOCK' : 'HEALTHY')"
              ></agri-status-badge>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let i">
              <div class="action-row">
                <button type="button" class="btn-link-olive btn-xs" (click)="openEdit(i)">Update Stock</button>
                <button type="button" class="btn-link-outline btn-xs" (click)="viewMovements(i)">Ledger</button>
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
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .filter-tabs { display: flex; gap: 0.4rem; }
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
    .tab-btn.active { background: var(--agri-olive); border-color: var(--agri-olive); color: #fff; }
    .edit-box, .mov-box { padding: 1.25rem; margin-bottom: 1.25rem; }
    .edit-box h3, .mov-head h3 { font-size: 1.1rem; margin-bottom: 0.75rem; }
    .edit-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; }
    .edit-row label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.78rem; color: var(--agri-muted); font-weight: 600; }
    .num-input, .note-input {
      padding: 0.48rem 0.65rem;
      border: 1px solid var(--agri-border-strong);
      border-radius: 4px;
      font-size: 0.9rem;
    }
    .num-input { width: 120px; }
    .note-label { flex: 1; min-width: 200px; }
    .mov-head { display: flex; justify-content: space-between; align-items: center; }
    .mov-list { display: grid; gap: 0.45rem; }
    .mov-row {
      display: grid;
      grid-template-columns: 110px 70px 1fr auto;
      gap: 0.75rem;
      font-size: 0.85rem;
      padding: 0.45rem 0;
      border-bottom: 1px solid var(--agri-border);
    }
    .mov-type { font-weight: 600; color: var(--agri-olive); }
    .mov-delta { font-weight: 600; }
    .mov-date { font-size: 0.78rem; color: var(--agri-muted); }
    .data-table { width: 100%; }
    .sub-id { font-size: 0.75rem; color: var(--agri-muted); }
    .action-row { display: flex; gap: 0.45rem; }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
  `]
})
export class FarmerInventoryPageComponent implements OnInit {
  private readonly inventoryApi = inject(InventoryApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['product', 'available', 'reserved', 'status', 'actions'];
  readonly items = signal<InventoryItem[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly lowStockOnly = signal(false);

  readonly editingItem = signal<InventoryItem | null>(null);
  editQty = 0;
  editThreshold = 10;
  editNote = '';

  readonly movementsProduct = signal<InventoryItem | null>(null);
  readonly movements = signal<StockMovement[]>([]);

  ngOnInit(): void {
    this.load();
  }

  setMode(lowOnly: boolean): void {
    this.lowStockOnly.set(lowOnly);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const obs = this.lowStockOnly() ? this.inventoryApi.listLowStock() : this.inventoryApi.listMine();
    obs.subscribe({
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

  openEdit(item: InventoryItem): void {
    this.editingItem.set(item);
    this.editQty = item.availableQty;
    this.editThreshold = item.lowStockThreshold;
    this.editNote = '';
  }

  saveStock(): void {
    const target = this.editingItem();
    if (!target) return;
    this.saving.set(true);
    this.inventoryApi.updateStock(target.productId, {
      availableQty: this.editQty,
      lowStockThreshold: this.editThreshold,
      note: this.editNote || undefined
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.editingItem.set(null);
        this.snackBar.open('Inventory updated.', 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  viewMovements(item: InventoryItem): void {
    this.movementsProduct.set(item);
    this.inventoryApi.getMovements(item.productId).subscribe({
      next: (list) => this.movements.set(list),
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 3000 })
    });
  }
}

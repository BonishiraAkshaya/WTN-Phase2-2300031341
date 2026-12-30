import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { Product } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-admin-products-page',
  standalone: true,
  imports: [CurrencyPipe, MatTableModule, MatSnackBarModule, LoadingStateComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Catalogue Governance</span>
        <h1>Product Monitoring</h1>
        <p class="sub">Inspect all farmer listings and toggle visibility if moderation is required.</p>
      </div>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading platform products…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="products()" class="data-table">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let p" class="mono">#{{ p.id }}</td>
          </ng-container>

          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Product &amp; Farmer</th>
            <td mat-cell *matCellDef="let p">
              <strong>{{ p.name }}</strong>
              <div class="sub-line">{{ p.farmerName }} · {{ p.categoryName }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>Price</th>
            <td mat-cell *matCellDef="let p">{{ p.unitPrice | currency:'INR':'symbol':'1.2-2' }} / {{ p.unit }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let p">
              <agri-status-badge [status]="p.active ? 'ACTIVE' : 'DISABLED'"></agri-status-badge>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let p">
              <button
                type="button"
                [class]="p.active ? 'btn-danger-solid btn-xs' : 'btn-link-olive btn-xs'"
                (click)="toggle(p)"
              >
                {{ p.active ? 'Deactivate' : 'Activate' }}
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </section>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 1.25rem; }
    h1 { font-size: 1.9rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .data-table { width: 100%; }
    .sub-line { font-size: 0.8rem; color: var(--agri-muted); }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
  `]
})
export class AdminProductsPageComponent implements OnInit {
  private readonly catalogApi = inject(CatalogApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['id', 'product', 'price', 'status', 'actions'];
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalogApi.listAllAdmin(0, 50).subscribe({
      next: (res) => {
        this.products.set(res.items);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  toggle(p: Product): void {
    this.catalogApi.updateProductStatus(p.id, !p.active).subscribe({
      next: () => {
        this.snackBar.open(`${p.name} ${!p.active ? 'activated' : 'deactivated'}.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 })
    });
  }
}

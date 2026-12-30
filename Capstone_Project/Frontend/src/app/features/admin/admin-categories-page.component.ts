import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { Category } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-admin-categories-page',
  standalone: true,
  imports: [FormsModule, MatTableModule, MatSnackBarModule, LoadingStateComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Catalogue Governance</span>
        <h1>Product Categories</h1>
        <p class="sub">Create, rename, or deactivate marketplace product categories.</p>
      </div>
    </div>

    <section class="surface-panel add-bar">
      <input type="text" [(ngModel)]="newName" placeholder="Category name (e.g., Dairy & Honey)" class="cat-input" />
      <input type="text" [(ngModel)]="newDesc" placeholder="Short description" class="cat-input desc" />
      <button type="button" class="btn-link-olive btn-xs" [disabled]="saving() || !newName.trim()" (click)="create()">
        {{ saving() ? 'Adding…' : 'Add Category' }}
      </button>
    </section>

    @if (loading()) {
      <agri-loading-state message="Loading categories…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="categories()" class="data-table">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let c" class="mono">#{{ c.id }}</td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let c">
              <strong>{{ c.name }}</strong>
              <div class="mono slug">{{ c.slug }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let c">{{ c.description || '—' }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let c">
              <agri-status-badge [status]="c.active ? 'ACTIVE' : 'DISABLED'"></agri-status-badge>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let c">
              @if (c.active) {
                <button type="button" class="btn-danger-solid btn-xs" (click)="deactivate(c)">Deactivate</button>
              } @else {
                <button type="button" class="btn-link-olive btn-xs" (click)="reactivate(c)">Reactivate</button>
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
    .page-head { margin-bottom: 1.25rem; }
    h1 { font-size: 1.9rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .add-bar { padding: 1rem; margin-bottom: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
    .cat-input { padding: 0.5rem 0.75rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; font-size: 0.9rem; min-width: 200px; }
    .cat-input.desc { flex: 1; }
    .data-table { width: 100%; }
    .slug { font-size: 0.76rem; color: var(--agri-muted); }
    .btn-xs { padding: 0.38rem 0.75rem; font-size: 0.8rem; }
  `]
})
export class AdminCategoriesPageComponent implements OnInit {
  private readonly catalogApi = inject(CatalogApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['id', 'name', 'description', 'status', 'actions'];
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  newName = '';
  newDesc = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalogApi.listAllCategories().subscribe({
      next: (list) => {
        this.categories.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  create(): void {
    if (!this.newName.trim()) return;
    this.saving.set(true);
    this.catalogApi.createCategory({ name: this.newName.trim(), description: this.newDesc.trim() || undefined }).subscribe({
      next: () => {
        this.saving.set(false);
        this.newName = '';
        this.newDesc = '';
        this.snackBar.open('Category added.', 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  deactivate(c: Category): void {
    this.catalogApi.deactivateCategory(c.id).subscribe({
      next: () => {
        this.snackBar.open(`${c.name} deactivated.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 })
    });
  }

  reactivate(c: Category): void {
    this.catalogApi.updateCategory(c.id, { name: c.name, description: c.description ?? undefined, active: true }).subscribe({
      next: () => {
        this.snackBar.open(`${c.name} reactivated.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 })
    });
  }
}

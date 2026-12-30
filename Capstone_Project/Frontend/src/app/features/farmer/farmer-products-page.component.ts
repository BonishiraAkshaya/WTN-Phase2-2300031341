import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { Category, Product, ProductUnit } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-farmer-products-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatTableModule,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Farmer Catalogue</span>
        <h1>My Product Listings</h1>
        <p class="sub">Publish harvests, set unit prices in INR, and initialize stock levels.</p>
      </div>
      <button mat-flat-button color="primary" type="button" (click)="openNew()">
        <span class="material-symbols-outlined">add</span> Add Product
      </button>
    </div>

    @if (showForm()) {
      <section class="surface-panel form-panel">
        <div class="panel-head">
          <h2>{{ editingId() ? 'Edit Product' : 'New Agricultural Product' }}</h2>
          <button type="button" class="btn-link-outline btn-xs" (click)="closeForm()">Cancel</button>
        </div>

        @if (formError()) {
          <div class="alert-banner error" role="alert">
            <span class="material-symbols-outlined">error</span>
            <span>{{ formError() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="save()" novalidate class="prod-form">
          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>Product Name</mat-label>
              <input matInput formControlName="name" placeholder="e.g., Guntur Red Chilies" />
              @if (form.controls.name.touched && form.controls.name.hasError('required')) {
                <mat-error>Product name is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select formControlName="categoryId">
                @for (c of categories(); track c.id) {
                  <mat-option [value]="c.id">{{ c.name }}</mat-option>
                }
              </mat-select>
              @if (form.controls.categoryId.touched && form.controls.categoryId.hasError('required')) {
                <mat-error>Select a category.</mat-error>
              }
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput rows="3" formControlName="description" placeholder="Describe harvest quality, variety, and packing."></textarea>
            @if (form.controls.description.touched && form.controls.description.hasError('minlength')) {
              <mat-error>Provide at least 10 characters.</mat-error>
            }
          </mat-form-field>

          <div class="three-col">
            <mat-form-field appearance="outline">
              <mat-label>Unit</mat-label>
              <mat-select formControlName="unit">
                @for (u of units; track u) {
                  <mat-option [value]="u">{{ u }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Price (INR)</mat-label>
              <input matInput type="number" step="0.01" formControlName="unitPrice" />
              @if (form.controls.unitPrice.touched && form.controls.unitPrice.hasError('min')) {
                <mat-error>Price must be positive.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Harvest Date</mat-label>
              <input matInput type="date" formControlName="harvestDate" />
            </mat-form-field>
          </div>

          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>Origin State</mat-label>
              <input matInput formControlName="originState" placeholder="e.g., Andhra Pradesh" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Origin District</mat-label>
              <input matInput formControlName="originDistrict" placeholder="e.g., Guntur" />
            </mat-form-field>
          </div>

          @if (!editingId()) {
            <div class="two-col">
              <mat-form-field appearance="outline">
                <mat-label>Initial Available Stock</mat-label>
                <input matInput type="number" formControlName="initialStock" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Low-Stock Alert Threshold</mat-label>
                <input matInput type="number" formControlName="lowStockThreshold" />
              </mat-form-field>
            </div>
          }

          <div class="image-picker-block">
            <div class="image-preview-row">
              <div class="preview-frame">
                <img
                  [src]="uploadedPreviewUrl() || form.controls.imageUrl.value || '/images/produce-editorial.webp'"
                  alt="Product preview"
                  (error)="onPreviewError($event)"
                />
              </div>
              <div class="image-controls">
                <mat-form-field appearance="outline" class="full-w">
                  <mat-label>Image URL or Asset Path</mat-label>
                  <input matInput formControlName="imageUrl" placeholder="/images/products/tomatoes.webp" (input)="uploadedPreviewUrl.set(null)" />
                  <mat-hint>Select a preset product photo below, upload a local image to preview, or paste a URL (max 400 chars).</mat-hint>
                </mat-form-field>

                <div class="upload-row">
                  <label class="btn-link-outline btn-xs upload-btn">
                    <span class="material-symbols-outlined">upload_file</span>
                    <span>Choose Image File</span>
                    <input type="file" accept="image/*" hidden (change)="onImageFileSelected($event)" />
                  </label>
                  @if (uploadNotice()) {
                    <span class="upload-note">{{ uploadNotice() }}</span>
                  }
                </div>
              </div>
            </div>

            <div class="gallery-wrap">
              <span class="gallery-label">Select from 36 Curated Product Photos</span>
              <div class="image-gallery">
                @for (asset of productImageAssets; track asset.url) {
                  <button
                    type="button"
                    class="gallery-thumb"
                    [class.selected]="form.controls.imageUrl.value === asset.url"
                    [title]="asset.label"
                    (click)="selectPresetImage(asset.url)"
                  >
                    <img [src]="asset.url" [alt]="asset.label" loading="lazy" />
                    <span>{{ asset.label }}</span>
                  </button>
                }
              </div>
            </div>
          </div>

          <div class="form-foot">
            <mat-checkbox formControlName="organic">Certified / Naturally Organic Produce</mat-checkbox>
            <button mat-flat-button color="primary" type="submit" [disabled]="saving()">
              {{ saving() ? 'Saving…' : (editingId() ? 'Update Product' : 'Publish Product') }}
            </button>
          </div>
        </form>
      </section>
    }

    @if (loading()) {
      <agri-loading-state message="Loading your product listings…"></agri-loading-state>
    } @else if (loadError()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ loadError() }}</span>
      </div>
    } @else if (products().length === 0) {
      <agri-empty-state
        icon="inventory_2"
        title="No products listed yet"
        description="Publish your first harvest listing to make it discoverable to buyers."
      >
        <button mat-flat-button color="primary" type="button" (click)="openNew()">Add First Product</button>
      </agri-empty-state>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="products()" class="data-table">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Product</th>
            <td mat-cell *matCellDef="let p">
              <div class="prod-cell">
                <strong>{{ p.name }}</strong>
                <span class="mono">{{ p.sku }} · {{ p.categoryName }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>Unit Price</th>
            <td mat-cell *matCellDef="let p" class="mono">
              {{ p.unitPrice | currency:'INR':'symbol':'1.2-2' }} / {{ p.unit }}
            </td>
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
              <div class="action-row">
                <button type="button" class="btn-link-outline btn-xs" (click)="openEdit(p)">Edit</button>
                @if (p.active) {
                  <button
                    type="button"
                    class="btn-danger-solid btn-xs"
                    [disabled]="deletingId() === p.id"
                    (click)="remove(p)"
                  >
                    {{ deletingId() === p.id ? 'Removing…' : 'Remove' }}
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
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .form-panel { padding: 1.5rem; margin-bottom: 1.5rem; }
    .panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .panel-head h2 { font-size: 1.2rem; }
    .prod-form { display: grid; gap: 0.35rem; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
    .three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.85rem; }
    .form-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 0.5rem; }
    .image-picker-block { display: grid; gap: 0.85rem; padding: 0.9rem; border: 1px solid var(--agri-border); border-radius: 4px; background: var(--agri-ivory); margin: 0.35rem 0; }
    .image-preview-row { display: grid; grid-template-columns: 120px 1fr; gap: 1rem; align-items: start; }
    .preview-frame { width: 120px; height: 96px; border-radius: 4px; overflow: hidden; border: 1px solid var(--agri-border-strong); background: #fff; }
    .preview-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .image-controls { display: grid; gap: 0.5rem; }
    .full-w { width: 100%; }
    .upload-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
    .upload-btn { display: inline-flex; align-items: center; gap: 0.35rem; cursor: pointer; }
    .upload-btn .material-symbols-outlined { font-size: 16px; }
    .upload-note { font-size: 0.78rem; color: var(--agri-muted); }
    .gallery-wrap { display: grid; gap: 0.45rem; }
    .gallery-label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--agri-muted); }
    .image-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 0.5rem; max-height: 190px; overflow-y: auto; padding: 0.25rem; }
    .gallery-thumb { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 0.3rem; border: 1px solid var(--agri-border); border-radius: 4px; background: #fff; cursor: pointer; font-size: 0.68rem; color: var(--agri-charcoal); text-align: center; }
    .gallery-thumb img { width: 100%; height: 48px; object-fit: cover; border-radius: 2px; display: block; }
    .gallery-thumb span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 100%; }
    .gallery-thumb.selected { border-color: var(--agri-olive); background: var(--agri-olive-soft); font-weight: 700; }
    .data-table { width: 100%; }
    .prod-cell { display: flex; flex-direction: column; gap: 0.15rem; padding: 0.5rem 0; }
    .prod-cell span { font-size: 0.78rem; color: var(--agri-muted); }
    .action-row { display: flex; gap: 0.45rem; }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
    @media (max-width: 780px) {
      .two-col, .three-col { grid-template-columns: 1fr; }
    }
  `]
})
export class FarmerProductsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly units: ProductUnit[] = ['KG', 'QUINTAL', 'GRAM', 'LITRE', 'DOZEN', 'CRATE'];
  readonly displayedColumns = ['name', 'price', 'status', 'actions'];

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly loadError = signal<string | null>(null);
  readonly formError = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly uploadedPreviewUrl = signal<string | null>(null);
  readonly uploadNotice = signal<string | null>(null);
  readonly uploadingImage = signal(false);

  readonly productImageAssets: Array<{ label: string; url: string }> = [
    'alphonso-mango', 'baby-potatoes', 'bajra-millet', 'basmati-rice', 'bhagwa-pomegranate',
    'black-pepper', 'black-urad', 'brown-flaxseed', 'castor-seeds', 'coriander-seeds',
    'cumin-seeds', 'farm-ginger', 'green-moong', 'green-okra', 'jowar-sorghum',
    'kabuli-chana', 'nagpur-orange', 'palak-spinach', 'pink-guava', 'purple-brinjal',
    'ragi-millet', 'rajma-chitra', 'raw-groundnuts', 'red-chilies', 'red-masoor',
    'red-onions', 'ripe-papaya', 'sharbati-wheat', 'sona-masoori-rice', 'sunflower-seeds',
    'tomatoes', 'toor-dal', 'turmeric-fingers', 'white-sesame', 'yelakki-banana', 'yellow-mustard'
  ].map((slug) => ({
    label: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    url: `/images/products/${slug}.webp`
  }));

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(160)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1200)]],
    unit: ['KG' as ProductUnit, [Validators.required]],
    unitPrice: [50, [Validators.required, Validators.min(0.01)]],
    originState: ['', [Validators.required, Validators.maxLength(80)]],
    originDistrict: ['', [Validators.maxLength(100)]],
    harvestDate: [''],
    imageUrl: ['/images/produce-editorial.jpg'],
    organic: [false],
    initialStock: [100, [Validators.min(0)]],
    lowStockThreshold: [15, [Validators.min(1)]]
  });

  ngOnInit(): void {
    this.catalogApi.listCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        if (cats.length > 0 && this.form.controls.categoryId.value === 0) {
          this.form.controls.categoryId.setValue(cats[0].id);
        }
      }
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.catalogApi.listMyProducts().subscribe({
      next: (list) => {
        this.products.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  openNew(): void {
    this.editingId.set(null);
    this.formError.set(null);
    this.uploadedPreviewUrl.set(null);
    this.uploadNotice.set(null);
    this.form.reset({
      name: '',
      categoryId: this.categories()[0]?.id ?? 0,
      description: '',
      unit: 'KG',
      unitPrice: 50,
      originState: '',
      originDistrict: '',
      harvestDate: '',
      imageUrl: '/images/produce-editorial.jpg',
      organic: false,
      initialStock: 100,
      lowStockThreshold: 15
    });
    this.showForm.set(true);
  }

  openEdit(p: Product): void {
    this.editingId.set(p.id);
    this.formError.set(null);
    this.uploadedPreviewUrl.set(null);
    this.uploadNotice.set(null);
    this.form.patchValue({
      name: p.name,
      categoryId: p.categoryId,
      description: p.description,
      unit: p.unit,
      unitPrice: p.unitPrice,
      originState: p.originState,
      originDistrict: p.originDistrict ?? '',
      harvestDate: p.harvestDate ?? '',
      imageUrl: p.imageUrl ?? '/images/produce-editorial.jpg',
      organic: p.organic
    });
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.uploadedPreviewUrl.set(null);
    this.uploadNotice.set(null);
  }

  selectPresetImage(url: string): void {
    this.uploadedPreviewUrl.set(null);
    this.uploadNotice.set(null);
    this.form.controls.imageUrl.setValue(url);
  }

  onImageFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.uploadNotice.set('Please select a valid JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.uploadNotice.set('Image must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.uploadedPreviewUrl.set(reader.result);
      }
    };
    reader.readAsDataURL(file);

    this.uploadingImage.set(true);
    this.uploadNotice.set('Uploading image…');
    this.catalogApi.uploadProductImage(file).subscribe({
      next: (res) => {
        this.uploadingImage.set(false);
        this.form.controls.imageUrl.setValue(res.imageUrl);
        this.uploadNotice.set('Image uploaded and ready to save.');
      },
      error: (err) => {
        this.uploadingImage.set(false);
        this.uploadNotice.set(extractErrorMessage(err, 'Image upload failed. You can still select a preset photo below.'));
      }
    });
  }

  onPreviewError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith('/images/produce-editorial.webp')) {
      img.src = '/images/produce-editorial.webp';
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set(null);
    const v = this.form.getRawValue();
    const payload = {
      ...v,
      harvestDate: v.harvestDate ? v.harvestDate : null
    };
    const id = this.editingId();
    const obs = id ? this.catalogApi.updateProduct(id, payload) : this.catalogApi.createProduct(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.editingId.set(null);
        this.snackBar.open(id ? 'Product updated.' : 'Product published & inventory initialized.', 'Close', { duration: 3500 });
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(extractErrorMessage(err));
      }
    });
  }

  remove(p: Product): void {
    this.deletingId.set(p.id);
    this.catalogApi.deleteProduct(p.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.snackBar.open(`${p.name} removed from active catalog.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.deletingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }
}

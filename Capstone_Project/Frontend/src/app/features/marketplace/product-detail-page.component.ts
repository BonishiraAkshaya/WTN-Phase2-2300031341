import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { InventoryApiService } from '../../core/services/inventory-api.service';
import { OrderApiService } from '../../core/services/order-api.service';
import { InventoryItem, Product } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-product-detail-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="detail-wrap" [class.in-public]="isPublicContext">
      <a [routerLink]="backLink" class="back-link">← Back to Marketplace</a>

      @if (loading()) {
        <agri-loading-state message="Loading product details…"></agri-loading-state>
      } @else if (error()) {
        <div class="alert-banner error" role="alert">
          <span class="material-symbols-outlined">error</span>
          <span>{{ error() }}</span>
        </div>
      } @else if (product()) {
        <div class="detail-grid">
          <div class="detail-media surface-panel">
            <img [src]="product()!.imageUrl || '/images/produce-editorial.webp'" [alt]="product()!.name" />
          </div>

          <section class="surface-panel detail-info">
            <div class="top-tags">
              <span class="eyebrow">{{ product()!.categoryName }}</span>
              @if (product()!.organic) {
                <agri-status-badge status="VERIFIED" label="ORGANIC"></agri-status-badge>
              }
            </div>

            <h1>{{ product()!.name }}</h1>
            <p class="mono sku">SKU: {{ product()!.sku }}</p>

            <div class="price-row">
              <span class="price">{{ product()!.unitPrice | currency:'INR':'symbol':'1.2-2' }}</span>
              <span class="unit">per {{ product()!.unit }}</span>
            </div>

            <div class="stock-panel">
              @if (inventory()) {
                <agri-status-badge
                  [status]="inventory()!.inStock ? (inventory()!.lowStock ? 'PENDING' : 'VERIFIED') : 'REJECTED'"
                  [label]="inventory()!.inStock ? (inventory()!.availableQty + ' ' + product()!.unit + ' available') : 'OUT OF STOCK'"
                ></agri-status-badge>
                @if (inventory()!.reservedQty > 0) {
                  <span class="mono reserved-note">{{ inventory()!.reservedQty }} reserved in active orders</span>
                }
              } @else if (inventoryUnavailable()) {
                <span class="mono reserved-note">Live inventory unavailable</span>
              } @else {
                <span class="mono reserved-note">Checking live inventory…</span>
              }
            </div>

            <p class="desc">{{ product()!.description }}</p>

            <dl class="facts">
              <div>
                <dt>Grower / Farm</dt>
                <dd>{{ product()!.farmerName }}</dd>
              </div>
              <div>
                <dt>Origin</dt>
                <dd>{{ product()!.originDistrict ? product()!.originDistrict + ', ' : '' }}{{ product()!.originState }}</dd>
              </div>
              @if (product()!.harvestDate) {
                <div>
                  <dt>Harvest Date</dt>
                  <dd class="mono">{{ product()!.harvestDate | date:'mediumDate' }}</dd>
                </div>
              }
            </dl>

            <div class="order-box">
              @if (auth.role() === 'CUSTOMER') {
                <div class="qty-row">
                  <label class="qty-label">
                    <span>Quantity ({{ product()!.unit }})</span>
                    <input
                      type="number"
                      min="1"
                      [max]="inventory()?.availableQty || 999"
                      [(ngModel)]="qty"
                      class="qty-input mono"
                    />
                  </label>
                  <button
                    mat-flat-button
                    color="primary"
                    type="button"
                    [disabled]="adding() || (inventory() && !inventory()!.inStock)"
                    (click)="addToCart()"
                  >
                    {{ adding() ? 'Adding…' : 'Add to Cart' }}
                  </button>
                  <a routerLink="/shop/cart" class="btn-link-outline">View Cart</a>
                </div>
                @if (cartError()) {
                  <div class="alert-banner error" role="alert">
                    <span class="material-symbols-outlined">error</span>
                    <span>{{ cartError() }}</span>
                  </div>
                }
              } @else if (!auth.isAuthenticated()) {
                <a routerLink="/auth/login" class="btn-link-olive">Sign In as Customer to Order</a>
              }
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-wrap.in-public {
      max-width: var(--container-max);
      margin: 0 auto;
      padding: 2rem var(--space-5) 3.5rem;
    }
    .back-link { display: inline-block; margin-bottom: 1.25rem; font-weight: 600; font-size: 0.9rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1.05fr; gap: 2rem; align-items: start; }
    .detail-media { overflow: hidden; }
    .detail-media img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
    .detail-info { padding: 1.75rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .top-tags { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    h1 { font-size: 2rem; }
    .sku { font-size: 0.76rem; color: var(--agri-muted); }
    .price-row { display: flex; align-items: baseline; gap: 0.45rem; margin-top: 0.35rem; }
    .price { font-size: 1.75rem; font-weight: 600; color: var(--agri-olive); }
    .unit { font-size: 0.92rem; color: var(--agri-muted); }
    .stock-panel { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
    .reserved-note { font-size: 0.78rem; color: var(--agri-muted); }
    .desc { color: var(--agri-charcoal); font-size: 0.95rem; line-height: 1.6; padding: 0.5rem 0; }
    .facts { border-top: 1px solid var(--agri-border); padding-top: 1rem; margin: 0; display: grid; gap: 0.6rem; }
    .facts div { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.9rem; }
    dt { color: var(--agri-muted); }
    dd { margin: 0; font-weight: 600; color: var(--agri-charcoal); }
    .order-box { border-top: 1px solid var(--agri-border); padding-top: 1rem; display: grid; gap: 0.75rem; }
    .qty-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; }
    .qty-label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.78rem; font-weight: 600; color: var(--agri-muted); }
    .qty-input { width: 92px; padding: 0.5rem 0.65rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; font-size: 0.95rem; }
    .similar-sec { margin-top: 2.5rem; padding-top: 1.75rem; border-top: 1px solid var(--agri-border); }
    .similar-sec h2 { font-size: 1.45rem; margin: 0.25rem 0 1.15rem; }
    .similar-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    .sim-card { overflow: hidden; text-decoration: none; color: var(--agri-charcoal); display: flex; flex-direction: column; }
    .sim-card img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; display: block; }
    .sim-body { padding: 0.9rem; display: grid; gap: 0.25rem; }
    .sim-cat { font-size: 0.72rem; color: var(--agri-terracotta); font-weight: 600; }
    .sim-body h3 { font-size: 1.02rem; }
    .sim-price { font-size: 0.9rem; font-weight: 600; color: var(--agri-olive); }
    @media (max-width: 840px) { .detail-grid, .similar-grid { grid-template-columns: 1fr; } }
  `]
})
export class ProductDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly inventoryApi = inject(InventoryApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly snackBar = inject(MatSnackBar);
  readonly auth = inject(AuthService);

  readonly isPublicContext = !this.router.url.startsWith('/shop');
  readonly backLink = this.isPublicContext ? '/marketplace' : '/shop/browse';

  readonly loading = signal(true);
  readonly adding = signal(false);
  readonly error = signal<string | null>(null);
  readonly cartError = signal<string | null>(null);
  readonly inventoryUnavailable = signal(false);
  readonly product = signal<Product | null>(null);
  readonly inventory = signal<InventoryItem | null>(null);
  qty = 1;

  ngOnInit(): void {
    this.route.paramMap.pipe(
      takeUntilDestroyed(this.destroyRef),
      switchMap((params) => {
        const id = Number(params.get('id'));
        this.loading.set(true);
        this.error.set(null);
        this.cartError.set(null);
        this.inventoryUnavailable.set(false);
        this.product.set(null);
        this.inventory.set(null);
        this.qty = 1;

        if (!id) {
          return of({ ok: false as const, message: 'Invalid product ID.' });
        }

        return this.catalogApi.getProduct(id).pipe(
          switchMap((p) =>
            this.inventoryApi.getByProduct(id).pipe(
              catchError(() => of(null)),
              map((inv) => ({ ok: true as const, product: p, inv }))
            )
          ),
          catchError((err) => of({ ok: false as const, message: extractErrorMessage(err, 'Product not found.') }))
        );
      })
    ).subscribe((result) => {
      if (!result.ok) {
        this.error.set(result.message);
        this.loading.set(false);
        return;
      }
      this.product.set(result.product);
      this.inventory.set(result.inv);
      this.inventoryUnavailable.set(result.inv === null);
      this.loading.set(false);
    });
  }

  addToCart(): void {
    const p = this.product();
    if (!p) return;
    this.adding.set(true);
    this.cartError.set(null);
    this.orderApi.addToCart(p.id, Math.max(1, this.qty)).subscribe({
      next: () => {
        this.adding.set(false);
        const ref = this.snackBar.open(`Added ${this.qty} ${p.unit} of ${p.name} to cart.`, 'Go to Cart', { duration: 4000 });
        ref.onAction().subscribe(() => this.router.navigate(['/shop/cart']));
      },
      error: (err) => {
        this.adding.set(false);
        this.cartError.set(extractErrorMessage(err, 'Unable to add item to cart.'));
      }
    });
  }
}

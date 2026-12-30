import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Subject, catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrderApiService } from '../../core/services/order-api.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { InventoryApiService } from '../../core/services/inventory-api.service';
import { Category, InventoryItem, Product } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'agri-marketplace-browse-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    LoadingStateComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="market-wrap" [class.in-public]="isPublicContext">
      <div class="page-head">
        <div>
          <span class="eyebrow">Direct Farm Catalogue</span>
          <h1>Fresh Agricultural Produce</h1>
          <p class="sub">
            Browse verified Indian harvests across six categories with real-time stock and direct Add to Cart.
          </p>
        </div>
        @if (totalElements() > 0) {
          <span class="mono count-pill">{{ totalElements() }} listings</span>
        }
      </div>

      @if (cartNotice()) {
        <div class="alert-banner success" role="status">
          <span class="material-symbols-outlined">check_circle</span>
          <span>{{ cartNotice() }}</span>
          <a routerLink="/shop/cart" class="notice-link">View Cart &rarr;</a>
        </div>
      }

      <div class="market-layout">
        <!-- Left Sidebar: Category & Price Filters -->
        <aside class="surface-panel filter-sidebar" aria-label="Marketplace Filters">
          <div class="filter-group">
            <label class="filter-label" for="market-search">Search Produce</label>
            <input
              id="market-search"
              type="search"
              class="filter-input"
              [(ngModel)]="q"
              (keyup.enter)="applyFilters()"
              placeholder="Tomatoes, rice, turmeric…"
            />
          </div>

          <div class="filter-group">
            <span class="filter-label">Categories</span>
            <div class="cat-filter-list">
              <button
                type="button"
                class="cat-chip"
                [class.active]="categoryId === null"
                (click)="selectCategory(null)"
              >
                All Categories
              </button>
              @for (cat of categories(); track cat.id) {
                <button
                  type="button"
                  class="cat-chip"
                  [class.active]="categoryId === cat.id"
                  (click)="selectCategory(cat.id)"
                >
                  {{ cat.name }}
                </button>
              }
            </div>
          </div>

          <div class="filter-group">
            <span class="filter-label">Price Range (INR)</span>
            <div class="price-inputs">
              <input
                type="number"
                class="filter-input"
                [(ngModel)]="minPrice"
                placeholder="Min ₹"
                min="0"
                aria-label="Minimum price"
              />
              <input
                type="number"
                class="filter-input"
                [(ngModel)]="maxPrice"
                placeholder="Max ₹"
                min="0"
                aria-label="Maximum price"
              />
            </div>
          </div>

          <div class="filter-group">
            <label class="filter-label" for="market-sort">Sort Order</label>
            <select id="market-sort" class="filter-input" [(ngModel)]="sort" (change)="applyFilters()">
              <option value="newest">Newest Harvests</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          <div class="filter-group">
            <mat-checkbox [(ngModel)]="organicOnly" (change)="applyFilters()">Organic Only</mat-checkbox>
          </div>

          <div class="sidebar-actions">
            <button mat-flat-button color="primary" type="button" (click)="applyFilters()">Apply Filters</button>
            <button type="button" class="btn-link-outline btn-xs" (click)="resetFilters()">Reset</button>
          </div>
        </aside>

        <!-- Main Right Area: Seasonal Highlight + 4-Column Grid -->
        <main class="market-main">
          @if (loading()) {
            <agri-loading-state message="Loading marketplace produce…"></agri-loading-state>
          } @else if (error()) {
            <div class="alert-banner error" role="alert">
              <span class="material-symbols-outlined">error</span>
              <span>{{ error() }}</span>
            </div>
          } @else if (products().length === 0) {
            <agri-empty-state
              icon="eco"
              title="No matching produce found"
              description="Try clearing filters or selecting another agricultural category."
            >
              <button type="button" class="btn-link-outline" (click)="resetFilters()">Clear Filters</button>
            </agri-empty-state>
          } @else {
            @if (seasonalProducts().length > 0 && !hasActiveFilters()) {
              <section class="seasonal-section">
                <div class="section-bar">
                  <div>
                    <span class="eyebrow">In Season Now</span>
                    <h2>Seasonal Harvest Picks</h2>
                  </div>
                  <button type="button" class="text-btn" (click)="selectSeasonalCategory()">
                    Filter Seasonal Fruits &rarr;
                  </button>
                </div>
                <div class="product-grid-4">
                  @for (p of seasonalProducts(); track p.id) {
                    <article class="surface-panel product-card">
                      <a [routerLink]="[detailPrefix, p.id]" class="img-wrap">
                        <img
                          [src]="p.imageUrl || '/images/produce-editorial.webp'"
                          [alt]="p.name"
                          loading="lazy"
                        />
                        @if (p.organic) {
                          <span class="organic-tag mono">ORGANIC</span>
                        }
                      </a>
                      <div class="card-body">
                        <span class="cat-tag">{{ p.categoryName }}</span>
                        <h3><a [routerLink]="[detailPrefix, p.id]">{{ p.name }}</a></h3>
                        <p class="origin">{{ p.farmerName }}</p>
                        <div class="price-stock-row">
                          <span class="price">{{ p.unitPrice | currency:'INR':'symbol':'1.2-2' }} <small>/ {{ p.unit }}</small></span>
                          @if (stockFor(p.id); as inv) {
                            <span class="stock-pill" [class.out]="!inv.inStock">
                              {{ inv.inStock ? inv.availableQty + ' ' + p.unit : 'Out' }}
                            </span>
                          }
                        </div>
                        <button
                          type="button"
                          class="add-cart-btn"
                          [disabled]="addingId() === p.id || (stockFor(p.id) && !stockFor(p.id)!.inStock)"
                          (click)="addToCart(p)"
                        >
                          {{ addingId() === p.id ? 'Adding…' : addedId() === p.id ? 'Added ✓' : 'Add to Cart' }}
                        </button>
                      </div>
                    </article>
                  }
                </div>
              </section>
            }

            <section class="all-catalogue">
              <div class="section-bar">
                <h2>{{ activeCategoryTitle() }}</h2>
                <span class="mono sub-count">Showing {{ products().length }} of {{ totalElements() }}</span>
              </div>

              <div class="product-grid-4">
                @for (p of products(); track p.id) {
                  <article class="surface-panel product-card">
                    <a [routerLink]="[detailPrefix, p.id]" class="img-wrap">
                      <img
                        [src]="p.imageUrl || '/images/produce-editorial.webp'"
                        [alt]="p.name"
                        loading="lazy"
                      />
                      @if (p.organic) {
                        <span class="organic-tag mono">ORGANIC</span>
                      }
                    </a>

                    <div class="card-body">
                      <span class="cat-tag">{{ p.categoryName }}</span>
                      <h3><a [routerLink]="[detailPrefix, p.id]">{{ p.name }}</a></h3>
                      <p class="origin">{{ p.farmerName }} &middot; {{ p.originState }}</p>

                      <div class="price-stock-row">
                        <span class="mono price">
                          {{ p.unitPrice | currency:'INR':'symbol':'1.2-2' }}
                          <small>/ {{ p.unit }}</small>
                        </span>
                        @if (stockFor(p.id); as inv) {
                          <span class="stock-pill" [class.out]="!inv.inStock">
                            {{ inv.inStock ? inv.availableQty + ' ' + p.unit : 'Out' }}
                          </span>
                        }
                      </div>

                      <button
                        type="button"
                        class="add-cart-btn"
                        [disabled]="addingId() === p.id || (stockFor(p.id) && !stockFor(p.id)!.inStock)"
                        (click)="addToCart(p)"
                      >
                        {{ addingId() === p.id ? 'Adding…' : addedId() === p.id ? 'Added ✓' : 'Add to Cart' }}
                      </button>
                    </div>
                  </article>
                }
              </div>

              @if (totalPages() > 1) {
                <div class="pager">
                  <button
                    type="button"
                    class="btn-link-outline btn-xs"
                    [disabled]="page() === 0"
                    (click)="goPage(page() - 1)"
                  >
                    Previous
                  </button>
                  <span class="mono page-info">Page {{ page() + 1 }} of {{ totalPages() }}</span>
                  <button
                    type="button"
                    class="btn-link-outline btn-xs"
                    [disabled]="page() + 1 >= totalPages()"
                    (click)="goPage(page() + 1)"
                  >
                    Next
                  </button>
                </div>
              }
            </section>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .market-wrap.in-public {
      max-width: 1320px;
      margin: 0 auto;
      padding: 28px 24px 60px;
    }

    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }

    .page-head h1 {
      font-size: clamp(1.6rem, 2.5vw, 2.2rem);
      margin-top: 4px;
    }

    .sub {
      color: var(--agri-muted);
      margin-top: 4px;
      font-size: 14px;
    }

    .count-pill {
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid var(--agri-border);
      background: #FFFFFF;
      font-size: 12px;
      color: var(--agri-olive);
    }

    .alert-banner.success {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      background: #edf5ea;
      border: 1px solid #bfd7b5;
      color: #27441c;
      font-size: 13px;
    }

    .notice-link {
      margin-left: auto;
      font-weight: 700;
      color: var(--agri-olive);
    }

    .market-layout {
      display: grid;
      grid-template-columns: 248px minmax(0, 1fr);
      gap: 22px;
      align-items: start;
    }

    .filter-sidebar {
      padding: 18px;
      position: sticky;
      top: 84px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .filter-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--agri-muted);
    }

    .filter-input {
      width: 100%;
      padding: 9px 11px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--agri-border);
      background: var(--agri-ivory);
      font: inherit;
      font-size: 13px;
      color: var(--agri-charcoal);
    }

    .cat-filter-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .cat-chip {
      text-align: left;
      padding: 7px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      background: transparent;
      font: inherit;
      font-size: 13px;
      color: var(--agri-charcoal);
      cursor: pointer;
      transition: background 140ms ease, color 140ms ease;
    }

    .cat-chip:hover {
      background: var(--agri-ivory);
    }

    .cat-chip.active {
      background: var(--agri-olive);
      color: #FFFFFF;
      font-weight: 600;
    }

    .price-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .sidebar-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .sidebar-actions button:first-child {
      flex: 1;
    }

    .seasonal-section {
      margin-bottom: 28px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--agri-border);
    }

    .section-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
      margin-bottom: 14px;
    }

    .section-bar h2 {
      font-size: 20px;
    }

    .sub-count {
      font-size: 12px;
      color: var(--agri-muted);
    }

    .text-btn {
      background: none;
      border: none;
      padding: 0;
      font: inherit;
      font-size: 13px;
      font-weight: 700;
      color: var(--agri-olive);
      cursor: pointer;
    }

    .product-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }

    .product-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #FFFFFF;
      transition: transform 150ms ease, box-shadow 150ms ease;
    }

    .product-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(37, 42, 36, 0.08);
    }

    .img-wrap {
      position: relative;
      display: block;
      aspect-ratio: 5 / 4;
      background: #FAF8F2;
      overflow: hidden;
    }

    .img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .organic-tag {
      position: absolute;
      top: 8px;
      left: 8px;
      padding: 2px 7px;
      border-radius: var(--radius-sm);
      background: var(--agri-olive);
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 600;
    }

    .card-body {
      padding: 12px 13px 13px;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 5px;
    }

    .cat-tag {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--agri-terracotta);
    }

    .card-body h3 {
      font-family: var(--font-display);
      font-size: 15px;
      line-height: 1.28;
    }

    .card-body h3 a:hover {
      color: var(--agri-olive);
    }

    .origin {
      font-size: 12px;
      color: var(--agri-muted);
      margin-bottom: 4px;
    }

    .price-stock-row {
      margin-top: auto;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 6px;
      padding-top: 6px;
    }

    .price {
      font-size: 15px;
      font-weight: 600;
      color: var(--agri-olive);
    }

    .price small {
      font-size: 11px;
      font-weight: 400;
      color: var(--agri-muted);
    }

    .stock-pill {
      font-size: 11px;
      font-weight: 600;
      color: #2f5e2e;
    }

    .stock-pill.out {
      color: var(--agri-terracotta);
    }

    .add-cart-btn {
      margin-top: 8px;
      width: 100%;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--agri-olive);
      background: var(--agri-olive);
      color: #FFFFFF;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 140ms ease, opacity 140ms ease;
    }

    .add-cart-btn:hover:not(:disabled) {
      background: #283622;
    }

    .add-cart-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .btn-xs {
      padding: 6px 12px;
      font-size: 12px;
    }

    .pager {
      margin-top: 24px;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 14px;
    }

    .page-info {
      font-size: 12px;
      color: var(--agri-muted);
    }

    @media (max-width: 1180px) {
      .product-grid-4 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 900px) {
      .market-layout {
        grid-template-columns: 1fr;
      }
      .filter-sidebar {
        position: static;
      }
      .cat-filter-list {
        flex-direction: row;
        flex-wrap: wrap;
      }
      .product-grid-4 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 520px) {
      .product-grid-4 {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MarketplaceBrowsePageComponent implements OnInit {
  private readonly catalogApi = inject(CatalogApiService);
  private readonly inventoryApi = inject(InventoryApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTrigger$ = new Subject<void>();

  readonly isPublicContext = !this.router.url.startsWith('/shop');
  readonly detailPrefix = this.isPublicContext ? '/marketplace/products' : '/shop/products';

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly seasonalProducts = signal<Product[]>([]);
  readonly stockMap = signal<Record<number, InventoryItem>>({});
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);

  readonly addingId = signal<number | null>(null);
  readonly addedId = signal<number | null>(null);
  readonly cartNotice = signal<string | null>(null);

  q = '';
  categoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  organicOnly = false;
  sort = 'newest';

  readonly activeCategoryTitle = computed(() => {
    if (this.categoryId === null) return 'All Marketplace Harvests';
    const match = this.categories().find((c) => c.id === this.categoryId);
    return match ? match.name : 'Filtered Harvests';
  });

  ngOnInit(): void {
    this.searchTrigger$.pipe(
      takeUntilDestroyed(this.destroyRef),
      switchMap(() => {
        this.loading.set(true);
        this.error.set(null);
        return this.catalogApi.searchProducts({
          q: this.q || undefined,
          categoryId: this.categoryId,
          minPrice: this.minPrice,
          maxPrice: this.maxPrice,
          organic: this.organicOnly ? true : null,
          sort: this.sort,
          page: this.page(),
          size: 24
        }).pipe(
          switchMap((res) => {
            const ids = Array.from(new Set(res.items.map((p) => p.id)));
            if (ids.length === 0) {
              return of({ ok: true as const, res, inventory: [] as InventoryItem[] });
            }
            return this.inventoryApi.getBatchAvailability(ids).pipe(
              catchError(() => of([] as InventoryItem[])),
              map((inventory) => ({ ok: true as const, res, inventory }))
            );
          }),
          catchError((err: unknown) => of({
            ok: false as const,
            message: extractErrorMessage(err, 'Failed to load marketplace products.')
          }))
        );
      })
    ).subscribe((result) => {
      if (!result.ok) {
        this.error.set(result.message);
        this.loading.set(false);
        return;
      }
      this.products.set(result.res.items);
      this.totalPages.set(result.res.totalPages);
      this.totalElements.set(result.res.totalElements);
      this.mergeStock(result.inventory);
      this.loading.set(false);
    });

    this.catalogApi.listCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        const seasonalCat = cats.find((c) => c.slug === 'seasonal-fruits' || /seasonal|fruit/i.test(c.name)) ?? cats[0];
        this.loadSeasonal(seasonalCat?.id ?? null);
      },
      error: () => this.loadSeasonal(null)
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((qp) => {
      const qpCat = qp.get('categoryId');
      this.categoryId = qpCat && !Number.isNaN(Number(qpCat)) ? Number(qpCat) : null;
      this.page.set(0);
      this.loadProducts();
    });
  }

  hasActiveFilters(): boolean {
    return !!(this.q.trim() || this.categoryId !== null || this.minPrice !== null || this.maxPrice !== null || this.organicOnly);
  }

  selectCategory(catId: number | null): void {
    this.categoryId = catId;
    this.applyFilters();
  }

  selectSeasonalCategory(): void {
    const seasonal = this.categories().find((c) => c.slug === 'seasonal-fruits');
    if (seasonal) {
      this.selectCategory(seasonal.id);
    }
  }

  applyFilters(): void {
    this.page.set(0);
    this.loadProducts();
    this.scrollToResultsTop();
  }

  resetFilters(): void {
    this.q = '';
    this.categoryId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.organicOnly = false;
    this.sort = 'newest';
    this.page.set(0);
    this.loadProducts();
    this.scrollToResultsTop();
  }

  goPage(nextPage: number): void {
    this.page.set(nextPage);
    this.loadProducts();
    this.scrollToResultsTop();
  }

  private scrollToResultsTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  stockFor(productId: number): InventoryItem | undefined {
    return this.stockMap()[productId];
  }

  addToCart(product: Product): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/auth/login']);
      return;
    }
    this.addingId.set(product.id);
    this.orderApi.addToCart(product.id, 1).subscribe({
      next: () => {
        this.addingId.set(null);
        this.addedId.set(product.id);
        this.cartNotice.set(`Added 1 ${product.unit} of ${product.name} to your cart.`);
        setTimeout(() => {
          if (this.addedId() === product.id) this.addedId.set(null);
        }, 1800);
      },
      error: (err: unknown) => {
        this.addingId.set(null);
        this.error.set(extractErrorMessage(err, 'Unable to add item to cart.'));
      }
    });
  }

  private loadSeasonal(seasonalCategoryId: number | null): void {
    this.catalogApi.searchProducts({ categoryId: seasonalCategoryId, page: 0, size: 4, sort: 'newest' }).subscribe({
      next: (res) => {
        this.seasonalProducts.set(res.items);
        const ids = res.items.map((p) => p.id);
        if (ids.length > 0) {
          this.inventoryApi.getBatchAvailability(ids).subscribe({
            next: (items) => this.mergeStock(items),
            error: () => {}
          });
        }
      },
      error: () => this.seasonalProducts.set([])
    });
  }

  private mergeStock(items: InventoryItem[]): void {
    if (items.length === 0) return;
    this.stockMap.update((prev) => {
      const next = { ...prev };
      for (const item of items) {
        next[item.productId] = item;
      }
      return next;
    });
  }

  private loadProducts(): void {
    this.searchTrigger$.next();
  }
}

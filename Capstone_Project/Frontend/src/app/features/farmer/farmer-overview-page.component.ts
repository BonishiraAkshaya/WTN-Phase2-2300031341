import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { catchError, forkJoin, of } from 'rxjs';
import { FarmerApiService } from '../../core/services/farmer-api.service';
import { OrderApiService } from '../../core/services/order-api.service';
import { InventoryApiService } from '../../core/services/inventory-api.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { FarmerProfile } from '../../core/models/api.models';
import { InventoryItem, Product } from '../../core/models/catalog.models';
import { FarmerSalesReport } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-farmer-overview-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, LoadingStateComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Farmer Operations</span>
        <h1>Workspace Overview</h1>
        <p class="sub">Your farm identity, verification status, and operational readiness.</p>
      </div>
      <a routerLink="/farmer/profile" class="btn-link-olive">Edit Farm Profile</a>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading farm operations profile…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (farmer()) {
      <section class="surface-panel status-panel">
        <div class="status-row">
          <div>
            <span class="eyebrow">Grower Verification</span>
            <h2>{{ farmer()!.farmName }}</h2>
            <p class="farm-loc">
              {{ farmer()!.ownerName }}
              @if (farmer()!.district || farmer()!.state) {
                · {{ farmer()!.district }}{{ farmer()!.district && farmer()!.state ? ', ' : '' }}{{ farmer()!.state }}
              }
            </p>
          </div>
          <agri-status-badge [status]="farmer()!.verificationStatus"></agri-status-badge>
        </div>

        @if (farmer()!.verificationStatus === 'PENDING') {
          <div class="alert-banner info">
            <span class="material-symbols-outlined">schedule</span>
            <span>
              Your farm profile is currently <strong>PENDING</strong> administrator review. Keep your
              district, state, and farm bio complete to speed up approval.
            </span>
          </div>
        } @else if (farmer()!.verificationStatus === 'REJECTED' || farmer()!.verificationStatus === 'SUSPENDED') {
          <div class="alert-banner error">
            <span class="material-symbols-outlined">warning</span>
            <span>
              Status: <strong>{{ farmer()!.verificationStatus }}</strong>.
              @if (farmer()!.rejectionReason) {
                Reason: {{ farmer()!.rejectionReason }}
              }
            </span>
          </div>
        } @else if (farmer()!.verificationStatus === 'VERIFIED') {
          <div class="alert-banner success">
            <span class="material-symbols-outlined">verified</span>
            <span>
              Verified on {{ farmer()!.verifiedAt | date:'mediumDate' }}. Your farm is approved for
              marketplace listings.
            </span>
          </div>
        }
      </section>

      <section class="kpi-grid">
        <article class="surface-panel kpi-card">
          <span class="eyebrow">Gross Sales Revenue</span>
          <strong class="kpi-val">{{ (salesReport()?.totalRevenue ?? 0) | currency:'INR':'symbol':'1.2-2' }}</strong>
          <span class="kpi-note">{{ salesReport()?.totalOrders ?? 0 }} total orders</span>
        </article>
        <article class="surface-panel kpi-card">
          <span class="eyebrow">Active Fulfillment</span>
          <strong class="kpi-val">{{ salesReport()?.activeOrders ?? 0 }}</strong>
          <span class="kpi-note">{{ salesReport()?.deliveredOrders ?? 0 }} delivered</span>
        </article>
        <article class="surface-panel kpi-card">
          <span class="eyebrow">Active Listings</span>
          <strong class="kpi-val">{{ activeProductCount() }}</strong>
          <span class="kpi-note">Published in catalog</span>
        </article>
        <article class="surface-panel kpi-card">
          <span class="eyebrow">Low-Stock Alerts</span>
          <strong class="kpi-val" [class.warn]="lowStockItems().length > 0">{{ lowStockItems().length }}</strong>
          <span class="kpi-note">Items at or below threshold</span>
        </article>
      </section>

      @if (lowStockItems().length > 0) {
        <section class="surface-panel alert-panel">
          <div class="alert-head">
            <div>
              <span class="eyebrow">Inventory Attention Needed</span>
              <h3>Low-Stock Products</h3>
            </div>
            <a routerLink="/farmer/inventory" class="card-link">Manage Stock →</a>
          </div>
          <div class="low-list">
            @for (inv of lowStockItems().slice(0, 5); track inv.id) {
              <div class="low-row">
                <span>{{ inv.productName }}</span>
                <span class="low-qty">{{ inv.availableQty }} left (threshold {{ inv.lowStockThreshold }})</span>
              </div>
            }
          </div>
        </section>
      }

      <div class="ops-grid">
        <article class="surface-panel ops-card">
          <span class="eyebrow">Identity</span>
          <h3>Farm Profile &amp; Verification</h3>
          <p>Update farm name, district, state, contact number, and cultivation summary.</p>
          <a routerLink="/farmer/profile" class="card-link">Open Profile →</a>
        </article>

        <article class="surface-panel ops-card">
          <span class="eyebrow">Catalogue &amp; Stock</span>
          <h3>Products &amp; Inventory</h3>
          <p>Manage {{ activeProductCount() }} active listings, upload product photos, and adjust stock levels.</p>
          <a routerLink="/farmer/products" class="card-link">Manage Products →</a>
        </article>

        <article class="surface-panel ops-card">
          <span class="eyebrow">Fulfillment</span>
          <h3>Incoming Orders &amp; Sales</h3>
          <p>Advance item fulfillment statuses and inspect daily revenue trends.</p>
          <a routerLink="/farmer/orders" class="card-link">Open Orders &amp; Sales →</a>
        </article>
      </div>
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
    h1 { font-size: 2rem; margin: 0.3rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.94rem; }
    .status-panel {
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      display: grid;
      gap: 1rem;
    }
    .status-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }
    .status-row h2 { font-size: 1.5rem; margin: 0.3rem 0 0.2rem; }
    .farm-loc { color: var(--agri-muted); font-size: 0.92rem; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .kpi-card { padding: 1.15rem; display: flex; flex-direction: column; gap: 0.25rem; }
    .kpi-val { font-size: 1.5rem; font-weight: 700; color: var(--agri-olive); }
    .kpi-val.warn { color: var(--agri-terracotta); }
    .kpi-note { font-size: 0.78rem; color: var(--agri-muted); }
    .alert-panel { padding: 1.25rem; margin-bottom: 1.25rem; display: grid; gap: 0.75rem; }
    .alert-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; }
    .alert-head h3 { font-size: 1.15rem; margin-top: 0.15rem; }
    .low-list { display: grid; gap: 0.4rem; }
    .low-row { display: flex; justify-content: space-between; font-size: 0.88rem; padding: 0.35rem 0; border-bottom: 1px solid var(--agri-border); }
    .low-qty { font-weight: 600; color: var(--agri-terracotta); }
    .ops-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    .ops-card {
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .step-tag {
      font-size: 0.7rem;
      font-weight: 600;
      color: var(--agri-terracotta);
    }
    .ops-card h3 { font-size: 1.15rem; }
    .ops-card p { font-size: 0.9rem; color: var(--agri-muted); flex: 1; }
    .card-link {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--agri-olive);
      margin-top: 0.35rem;
    }
    @media (max-width: 900px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 720px) {
      .ops-grid, .kpi-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class FarmerOverviewPageComponent implements OnInit {
  private readonly farmerApi = inject(FarmerApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly inventoryApi = inject(InventoryApiService);
  private readonly catalogApi = inject(CatalogApiService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly farmer = signal<FarmerProfile | null>(null);
  readonly salesReport = signal<FarmerSalesReport | null>(null);
  readonly lowStockItems = signal<InventoryItem[]>([]);
  readonly activeProductCount = signal(0);

  ngOnInit(): void {
    forkJoin({
      farmer: this.farmerApi.getMyProfile(),
      report: this.orderApi.getFarmerSalesReport().pipe(catchError(() => of(null))),
      lowStock: this.inventoryApi.listLowStock().pipe(catchError(() => of([] as InventoryItem[]))),
      products: this.catalogApi.listMyProducts().pipe(catchError(() => of([] as Product[])))
    }).subscribe({
      next: ({ farmer, report, lowStock, products }) => {
        this.farmer.set(farmer);
        this.salesReport.set(report);
        this.lowStockItems.set(lowStock);
        this.activeProductCount.set(products.filter((p) => p.active).length);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }
}

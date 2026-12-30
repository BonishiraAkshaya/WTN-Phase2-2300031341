import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrderApiService } from '../../core/services/order-api.service';
import { FarmerApiService } from '../../core/services/farmer-api.service';
import { FarmerSalesReport, OrderItem, OrderResponse } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { formatStatusLabel } from '../../core/utils/format-label.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-farmer-orders-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    MatTableModule,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Farmer Fulfillment &amp; Analytics</span>
        <h1>Orders &amp; Sales Dashboard</h1>
        <p class="sub">Real-time revenue metrics from confirmed orders and fulfillment workflow controls.</p>
      </div>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading farmer orders and sales report…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else {
      <!-- Sales KPIs (real SQL-backed aggregates) -->
      @if (report()) {
        <section class="kpi-grid">
          <article class="surface-panel kpi-card">
            <span class="eyebrow">Gross Sales Revenue</span>
            <strong class="kpi-val">{{ report()!.totalRevenue | currency:'INR':'symbol':'1.2-2' }}</strong>
            <span class="kpi-note">Confirmed &amp; fulfilled orders</span>
          </article>
          <article class="surface-panel kpi-card">
            <span class="eyebrow">Total Orders</span>
            <strong class="kpi-val">{{ report()!.totalOrders }}</strong>
            <span class="kpi-note">Excluding cancelled/failed</span>
          </article>
          <article class="surface-panel kpi-card">
            <span class="eyebrow">Active Fulfillment</span>
            <strong class="kpi-val">{{ report()!.activeOrders }}</strong>
            <span class="kpi-note">Awaiting packing or delivery</span>
          </article>
          <article class="surface-panel kpi-card">
            <span class="eyebrow">Delivered</span>
            <strong class="kpi-val">{{ report()!.deliveredOrders }}</strong>
            <span class="kpi-note">Completed deliveries</span>
          </article>
        </section>

        @if (report()!.dailyRevenue.length > 0) {
          <section class="surface-panel top-panel">
            <h2>Daily Sales Revenue</h2>
            <div class="daily-bars">
              @for (d of report()!.dailyRevenue; track d.date) {
                <div class="bar-col" [title]="d.date + ': ₹' + d.revenue + ' (' + d.orderCount + ' orders)'">
                  <span class="bar-amt">{{ d.revenue | currency:'INR':'symbol':'1.2-2' }}</span>
                  <div class="bar-track">
                    <div class="bar-fill" [style.height.%]="barHeightPct(d.revenue)"></div>
                  </div>
                  <span class="mono bar-date">{{ d.date.slice(5) }}</span>
                </div>
              }
            </div>
          </section>
        }

        @if (report()!.topProducts.length > 0) {
          <section class="surface-panel top-panel">
            <h2>Top Performing Products</h2>
            <div class="top-list">
              @for (tp of report()!.topProducts; track tp.productId) {
                <div class="top-row">
                  <span>{{ tp.productName }}</span>
                  <span>{{ tp.unitsSold }} units</span>
                  <span>{{ tp.revenue | currency:'INR':'symbol':'1.2-2' }}</span>
                </div>
              }
            </div>
          </section>
        }
      }

      <!-- Orders Queue -->
      @if (orders().length === 0) {
        <agri-empty-state
          icon="receipt_long"
          title="No incoming orders yet"
          description="When customers place orders containing your products, they will appear here for fulfillment."
        ></agri-empty-state>
      } @else {
        <section class="surface-panel table-scroll">
          <table mat-table [dataSource]="orders()" class="data-table">
            <ng-container matColumnDef="order">
              <th mat-header-cell *matHeaderCellDef>Order</th>
              <td mat-cell *matCellDef="let o">
                <strong class="mono">{{ o.orderNumber }}</strong>
                <div class="sub-line mono">{{ o.createdAt | date:'short' }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="items">
              <th mat-header-cell *matHeaderCellDef>Your Items</th>
              <td mat-cell *matCellDef="let o">
                @for (it of myItemsFor(o); track it.id) {
                  <div class="item-mini">
                    {{ it.productName }} × {{ it.quantity }}
                    @if (it.fulfillmentStatus) {
                      <span class="item-st">({{ formatLabel(it.fulfillmentStatus) }})</span>
                    }
                  </div>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="total">
              <th mat-header-cell *matHeaderCellDef>Total</th>
              <td mat-cell *matCellDef="let o">{{ o.totalAmount | currency:'INR':'symbol':'1.2-2' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Your Status</th>
              <td mat-cell *matCellDef="let o">
                <agri-status-badge [status]="badgeTone(farmerStatusFor(o))" [label]="farmerStatusFor(o)"></agri-status-badge>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Next Step</th>
              <td mat-cell *matCellDef="let o">
                <div class="row-actions">
                  @if (nextStatusFor(farmerStatusFor(o)); as next) {
                    <button
                      type="button"
                      class="btn-link-olive btn-xs"
                      [disabled]="actingId() === o.id"
                      (click)="advance(o, next.target)"
                    >
                      {{ actingId() === o.id ? 'Updating…' : next.label }}
                    </button>
                  }
                  @if (canCancelFarmerItems(farmerStatusFor(o))) {
                    <button
                      type="button"
                      class="btn-danger-solid btn-xs"
                      [disabled]="actingId() === o.id"
                      (click)="advance(o, 'CANCELLED')"
                    >
                      Cancel Items
                    </button>
                  }
                  @if (!nextStatusFor(farmerStatusFor(o)) && !canCancelFarmerItems(farmerStatusFor(o))) {
                    <span class="sub-line mono">—</span>
                  }
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </section>
      }
    }
  `,
  styles: [`
    .page-head { margin-bottom: 1.5rem; }
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .kpi-card { padding: 1.15rem; display: flex; flex-direction: column; gap: 0.3rem; }
    .kpi-val { font-size: 1.55rem; font-weight: 600; color: var(--agri-olive); }
    .kpi-note { font-size: 0.78rem; color: var(--agri-muted); }
    .top-panel { padding: 1.25rem; margin-bottom: 1.25rem; }
    .top-panel h2 { font-size: 1.15rem; margin-bottom: 0.75rem; }
    .top-list { display: grid; gap: 0.45rem; }
    .top-row { display: grid; grid-template-columns: 1fr auto auto; gap: 1rem; font-size: 0.9rem; padding: 0.4rem 0; border-bottom: 1px solid var(--agri-border); }
    .daily-bars { display: flex; align-items: flex-end; gap: 0.75rem; min-height: 120px; overflow-x: auto; padding-top: 0.5rem; }
    .bar-col { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; min-width: 56px; flex: 1; }
    .bar-amt { font-size: 0.72rem; font-weight: 600; color: var(--agri-olive); }
    .bar-track { width: 100%; max-width: 36px; height: 72px; background: var(--agri-ivory-deep); border-radius: 4px 4px 0 0; display: flex; align-items: flex-end; overflow: hidden; }
    .bar-fill { width: 100%; background: var(--agri-olive); border-radius: 4px 4px 0 0; min-height: 6px; transition: height 200ms ease; }
    .bar-date { font-size: 0.7rem; color: var(--agri-muted); }
    .data-table { width: 100%; }
    .sub-line { font-size: 0.76rem; color: var(--agri-muted); }
    .item-mini { font-size: 0.86rem; }
    .item-st { font-size: 0.74rem; color: var(--agri-muted); margin-left: 0.25rem; }
    .row-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
    .btn-xs { padding: 0.34rem 0.7rem; font-size: 0.78rem; }
    @media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 520px) { .kpi-grid { grid-template-columns: 1fr; } }
  `]
})
export class FarmerOrdersPageComponent implements OnInit {
  private readonly orderApi = inject(OrderApiService);
  private readonly farmerApi = inject(FarmerApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['order', 'items', 'total', 'status', 'actions'];
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly actingId = signal<number | null>(null);
  readonly farmerId = signal<number | null>(null);
  readonly orders = signal<OrderResponse[]>([]);
  readonly report = signal<FarmerSalesReport | null>(null);

  ngOnInit(): void {
    this.farmerApi.getMyProfile().subscribe({
      next: (p) => this.farmerId.set(p.id),
      error: () => {}
    });
    this.load();
  }

  myItemsFor(o: OrderResponse): OrderItem[] {
    const fid = this.farmerId();
    if (!fid) return o.items;
    const mine = o.items.filter((i) => i.farmerId === fid);
    return mine.length > 0 ? mine : o.items;
  }

  farmerStatusFor(o: OrderResponse): string {
    const mine = this.myItemsFor(o);
    return mine[0]?.fulfillmentStatus ?? o.status;
  }

  canCancelFarmerItems(status: string): boolean {
    return status === 'CONFIRMED' || status === 'PROCESSING';
  }

  formatLabel(status: string): string {
    return formatStatusLabel(status);
  }

  barHeightPct(revenue: number): number {
    const days = this.report()?.dailyRevenue ?? [];
    const max = Math.max(1, ...days.map((d) => d.revenue));
    return Math.max(8, Math.round((revenue / max) * 100));
  }

  load(): void {
    this.loading.set(true);
    this.orderApi.listFarmerOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.orderApi.getFarmerSalesReport().subscribe({
          next: (rep) => {
            this.report.set(rep);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  nextStatusFor(status: string): { target: string; label: string } | null {
    switch (status) {
      case 'CONFIRMED': return { target: 'PROCESSING', label: 'Start Processing' };
      case 'PROCESSING': return { target: 'PACKED', label: 'Mark Packed' };
      case 'PACKED': return { target: 'SHIPPED', label: 'Mark Shipped' };
      case 'SHIPPED': return { target: 'DELIVERED', label: 'Mark Delivered' };
      default: return null;
    }
  }

  advance(o: OrderResponse, nextStatus: string): void {
    this.actingId.set(o.id);
    this.orderApi.updateFarmerOrderStatus(o.id, nextStatus, `Updated to ${nextStatus}`).subscribe({
      next: () => {
        this.actingId.set(null);
        this.snackBar.open(`Order ${o.orderNumber} updated to ${nextStatus}.`, 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.actingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  badgeTone(status: string): string {
    switch (status) {
      case 'DELIVERED':
      case 'CONFIRMED': return 'VERIFIED';
      case 'CANCELLED':
      case 'PAYMENT_FAILED': return 'REJECTED';
      default: return 'PENDING';
    }
  }
}

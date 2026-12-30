import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrderApiService } from '../../core/services/order-api.service';
import { PaymentApiService } from '../../core/services/payment-api.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { OrderResponse, PaymentResponse } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { formatStatusLabel } from '../../core/utils/format-label.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-orders-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Order History &amp; Tracking</span>
        <h1>My Orders</h1>
        <p class="sub">Track live fulfillment milestones, inspect payment receipts, or cancel eligible orders.</p>
      </div>
      <a routerLink="/shop/browse" class="btn-link-outline">Browse Marketplace</a>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading your orders…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (orders().length === 0) {
      <agri-empty-state
        icon="local_shipping"
        title="No orders placed yet"
        description="Once you place an order from your shopping cart, you can track every status transition here."
      >
        <a routerLink="/shop/browse" class="btn-link-olive">Start Shopping</a>
      </agri-empty-state>
    } @else {
      <div class="orders-stack">
        @for (o of orders(); track o.id) {
          <article class="surface-panel order-card">
            <div class="order-top">
              <div>
                <span class="mono order-num">{{ o.orderNumber }}</span>
                <span class="mono order-date"> · {{ o.createdAt | date:'medium' }}</span>
              </div>
              <agri-status-badge [status]="badgeTone(o.status)" [label]="o.status"></agri-status-badge>
            </div>

            <div class="delivery-track" aria-label="Delivery progress">
              @if (o.status === 'CANCELLED' || o.status === 'PAYMENT_FAILED') {
                <div class="track-stopped">
                  <span class="material-symbols-outlined">cancel</span>
                  <span>{{ o.status === 'CANCELLED' ? 'Order Cancelled — Stock Restored' : 'Payment Failed — Place a New Order' }}</span>
                </div>
              } @else {
                @for (step of deliverySteps; track step.key; let idx = $index) {
                  <div class="track-step" [class.done]="stepRank(o.status) >= idx" [class.current]="o.status === step.key">
                    <span class="dot"></span>
                    <span class="step-lbl">{{ step.label }}</span>
                  </div>
                }
              }
            </div>

            <div class="items-list">
              @for (it of o.items; track it.id) {
                <div class="item-row">
                  <div class="item-left">
                    <img class="item-thumb" [src]="productImageFor(it.productId)" [alt]="it.productName" loading="lazy" />
                    <div class="item-meta">
                      <span class="item-name">{{ it.productName }}</span>
                      <span class="item-qty">{{ it.quantity }} {{ it.unit }}</span>
                      @if (it.fulfillmentStatus) {
                        <agri-status-badge [status]="badgeTone(it.fulfillmentStatus)" [label]="it.fulfillmentStatus"></agri-status-badge>
                      }
                    </div>
                  </div>
                  <span class="item-price">{{ it.lineTotal | currency:'INR':'symbol':'1.2-2' }}</span>
                </div>
              }
            </div>

            <div class="order-foot">
              <div>
                <span class="addr-line">{{ o.shippingAddressSnapshot }}</span>
                <div class="total-line">Total: {{ o.totalAmount | currency:'INR':'symbol':'1.2-2' }}</div>
              </div>
              <div class="foot-actions">
                @if (o.status === 'PENDING_PAYMENT') {
                  <a [routerLink]="['/shop/checkout']" [queryParams]="{ orderId: o.id }" class="btn-link-olive btn-xs">
                    Complete Payment
                  </a>
                }
                <button type="button" class="btn-link-outline btn-xs" (click)="toggleDetails(o.id)">
                  {{ expandedId() === o.id ? 'Hide Timeline' : 'Track Timeline' }}
                </button>
                @if (canCancel(o.status)) {
                  <button
                    type="button"
                    class="btn-danger-solid btn-xs"
                    [disabled]="cancellingId() === o.id"
                    (click)="cancel(o)"
                  >
                    {{ cancellingId() === o.id ? 'Cancelling…' : 'Cancel Order' }}
                  </button>
                }
              </div>
            </div>

            @if (expandedId() === o.id) {
              <div class="timeline-box">
                <h4>Status Timeline</h4>
                <ol class="timeline">
                  @for (h of o.statusHistory; track $index) {
                    <li>
                      <span class="t-status">{{ formatLabel(h.toStatus) }}</span>
                      <span class="t-reason">{{ h.reason || 'Status updated' }}</span>
                      <span class="t-time">{{ h.createdAt | date:'short' }}</span>
                    </li>
                  }
                </ol>
                @if (paymentsByOrder()[o.id]?.length) {
                  <h4>Sandbox Payment Records</h4>
                  @for (p of paymentsByOrder()[o.id]; track p.id) {
                    <div class="pay-rec">
                      <span class="mono">{{ p.transactionRef }}</span> · {{ formatLabel(p.paymentMethod) }} · {{ formatLabel(p.status) }} · <strong>{{ p.amount | currency:'INR':'symbol':'1.2-2' }}</strong>
                    </div>
                  }
                }
              </div>
            }
          </article>
        }
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .orders-stack { display: grid; gap: 0.85rem; }
    .order-card { padding: 1.1rem 1.25rem; display: grid; gap: 0.7rem; }
    .order-top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
    .order-num { font-weight: 700; color: var(--agri-olive); }
    .order-date { font-size: 0.8rem; color: var(--agri-muted); }
    .delivery-track { display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.35rem; padding: 0.5rem 0.65rem; background: var(--agri-ivory); border: 1px solid var(--agri-border); border-radius: 4px; }
    .track-step { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; font-size: 0.68rem; color: var(--agri-muted); text-align: center; }
    .track-step .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--agri-border-strong); }
    .track-step.done { color: var(--agri-olive); font-weight: 600; }
    .track-step.done .dot { background: var(--agri-olive); }
    .track-step.current .dot { box-shadow: 0 0 0 3px var(--agri-olive-soft); }
    .track-stopped { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; font-weight: 600; color: var(--status-rejected-ink); }
    .track-stopped .material-symbols-outlined { font-size: 16px; }
    .items-list { border-top: 1px solid var(--agri-border); border-bottom: 1px solid var(--agri-border); padding: 0.55rem 0; display: grid; gap: 0.45rem; }
    .item-row { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; font-size: 0.9rem; }
    .item-left { display: flex; align-items: center; gap: 0.65rem; min-width: 0; }
    .item-thumb { width: 42px; height: 42px; border-radius: 4px; object-fit: cover; border: 1px solid var(--agri-border); flex-shrink: 0; background: var(--agri-ivory); }
    .item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; }
    .item-name { font-weight: 600; color: var(--agri-charcoal); }
    .item-qty { font-size: 0.8rem; color: var(--agri-muted); }
    .item-price { font-weight: 600; color: var(--agri-charcoal); white-space: nowrap; }
    .order-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 0.75rem; }
    .addr-line { font-size: 0.82rem; color: var(--agri-muted); }
    .total-line { font-weight: 700; font-size: 1rem; margin-top: 0.15rem; color: var(--agri-olive); }
    @media (max-width: 680px) { .delivery-track { grid-template-columns: repeat(3, 1fr); } }
    .foot-actions { display: flex; gap: 0.5rem; }
    .btn-xs { padding: 0.36rem 0.75rem; font-size: 0.8rem; }
    .timeline-box { background: var(--agri-ivory); border: 1px solid var(--agri-border); border-radius: 4px; padding: 1rem; display: grid; gap: 0.6rem; }
    .timeline-box h4 { font-family: var(--font-mono); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--agri-muted); margin: 0; }
    .timeline { margin: 0; padding-left: 1.15rem; display: grid; gap: 0.4rem; font-size: 0.86rem; }
    .timeline li { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: baseline; }
    .t-status { font-weight: 700; color: var(--agri-olive); }
    .t-reason { color: var(--agri-charcoal); }
    .t-time { font-size: 0.76rem; color: var(--agri-muted); margin-left: auto; }
    .pay-rec { font-size: 0.8rem; color: var(--agri-charcoal); }
  `]
})
export class OrdersPageComponent implements OnInit {
  private readonly orderApi = inject(OrderApiService);
  private readonly paymentApi = inject(PaymentApiService);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly orders = signal<OrderResponse[]>([]);
  readonly expandedId = signal<number | null>(null);
  readonly cancellingId = signal<number | null>(null);
  readonly paymentsByOrder = signal<Record<number, PaymentResponse[]>>({});
  readonly productImageMap = signal<Record<number, string>>({});

  readonly deliverySteps = [
    { key: 'PENDING_PAYMENT', label: 'Placed' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'PROCESSING', label: 'Processing' },
    { key: 'PACKED', label: 'Packed' },
    { key: 'SHIPPED', label: 'Shipped' },
    { key: 'DELIVERED', label: 'Delivered' }
  ];

  ngOnInit(): void {
    this.catalogApi.searchProducts({ page: 0, size: 100 }).subscribe({
      next: (res) => {
        const map: Record<number, string> = {};
        for (const p of res.items) {
          if (p.imageUrl) map[p.id] = p.imageUrl;
        }
        this.productImageMap.set(map);
      },
      error: () => {}
    });
    this.load();
  }

  productImageFor(productId: number): string {
    return this.productImageMap()[productId] || '/images/produce-editorial.webp';
  }

  stepRank(status: string): number {
    return this.deliverySteps.findIndex((s) => s.key === status);
  }

  formatLabel(status: string): string {
    return formatStatusLabel(status);
  }

  load(): void {
    this.loading.set(true);
    this.orderApi.listMyOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  toggleDetails(orderId: number): void {
    if (this.expandedId() === orderId) {
      this.expandedId.set(null);
      return;
    }
    this.expandedId.set(orderId);
    if (!this.paymentsByOrder()[orderId]) {
      this.paymentApi.getByOrder(orderId).subscribe({
        next: (list) => this.paymentsByOrder.update((m) => ({ ...m, [orderId]: list })),
        error: () => {}
      });
    }
  }

  canCancel(status: string): boolean {
    return status === 'PENDING_PAYMENT' || status === 'CONFIRMED' || status === 'PROCESSING';
  }

  cancel(o: OrderResponse): void {
    this.cancellingId.set(o.id);
    const wasPaid = o.status === 'CONFIRMED' || o.status === 'PROCESSING';
    this.orderApi.cancelOrder(o.id, 'Cancelled by customer').subscribe({
      next: () => {
        this.cancellingId.set(null);
        const msg = wasPaid
          ? `Order ${o.orderNumber} cancelled, sandbox refund initiated, and stock restored.`
          : `Order ${o.orderNumber} cancelled and stock restored.`;
        this.snackBar.open(msg, 'Close', { duration: 4000 });
        this.paymentApi.getByOrder(o.id).subscribe({
          next: (list) => this.paymentsByOrder.update((m) => ({ ...m, [o.id]: list })),
          error: () => {}
        });
        this.load();
      },
      error: (err) => {
        this.cancellingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  badgeTone(status: string): string {
    switch (status) {
      case 'DELIVERED':
      case 'CONFIRMED':
        return 'VERIFIED';
      case 'CANCELLED':
      case 'PAYMENT_FAILED':
        return 'REJECTED';
      default:
        return 'PENDING';
    }
  }
}

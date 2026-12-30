import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserApiService } from '../../core/services/user-api.service';
import { OrderApiService } from '../../core/services/order-api.service';
import { PaymentApiService } from '../../core/services/payment-api.service';
import { Address } from '../../core/models/api.models';
import { CartResponse, OrderResponse, PaymentMethod, PaymentResponse } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { formatStatusLabel } from '../../core/utils/format-label.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-checkout-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Secure Checkout</span>
        <h1>Delivery &amp; Sandbox Payment</h1>
        <p class="sub">Select a delivery address, reserve stock, and complete the simulated payment.</p>
      </div>
      <a routerLink="/shop/cart" class="btn-link-outline">Back to Cart</a>
    </div>

    @if (loading()) {
      <agri-loading-state message="Preparing checkout…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (!placedOrder()) {
      <!-- Step 1: Address & Order Placement -->
      @if (!cart() || cart()!.items.length === 0) {
        <div class="surface-panel empty-box">
          <h2>No items in cart</h2>
          <p class="sub">Add produce to your cart before checking out.</p>
          <a routerLink="/shop/browse" class="btn-link-olive">Browse Marketplace</a>
        </div>
      } @else {
        <div class="checkout-grid">
          <section class="surface-panel panel">
            <div class="panel-head">
              <h2>1. Select Delivery Address</h2>
              <a routerLink="/shop/addresses" class="add-addr-link">+ Manage Addresses</a>
            </div>

            @if (addresses().length === 0) {
              <div class="alert-banner info">
                <span class="material-symbols-outlined">info</span>
                <span>No saved addresses found. Enter a delivery address below or save one in Addresses.</span>
              </div>
              <textarea
                rows="3"
                class="addr-textarea"
                [(ngModel)]="manualAddress"
                placeholder="Recipient name, phone, street, city, state, PIN code"
              ></textarea>
            } @else {
              <div class="addr-options">
                @for (addr of addresses(); track addr.id) {
                  <label class="addr-opt" [class.selected]="selectedAddressId === addr.id">
                    <input type="radio" name="addr" [value]="addr.id" [(ngModel)]="selectedAddressId" />
                    <div>
                      <strong>{{ addr.label }} — {{ addr.recipientName }}</strong>
                      <p>{{ addr.line1 }}, {{ addr.city }}, {{ addr.state }} {{ addr.postalCode }} · Tel: {{ addr.phone }}</p>
                    </div>
                  </label>
                }
              </div>
            }

            <label class="notes-label">
              <span>Order Notes (Optional)</span>
              <input type="text" [(ngModel)]="notes" class="notes-input" placeholder="e.g., Morning delivery preferred" />
            </label>
          </section>

          <aside class="surface-panel panel">
            <h2>2. Order Review</h2>
            <ul class="mini-list">
              @for (item of cart()!.items; track item.productId) {
                <li>
                  <span>{{ item.productName }} × {{ item.quantity }}</span>
                  <span>{{ item.lineTotal | currency:'INR':'symbol':'1.2-2' }}</span>
                </li>
              }
            </ul>
            <dl class="totals">
              <div><dt>Subtotal</dt><dd>{{ cart()!.subtotalAmount | currency:'INR':'symbol':'1.2-2' }}</dd></div>
              <div><dt>Delivery</dt><dd>{{ cart()!.deliveryFee === 0 ? 'FREE' : (cart()!.deliveryFee | currency:'INR':'symbol':'1.2-2') }}</dd></div>
              <div class="grand"><dt>Total</dt><dd>{{ cart()!.totalAmount | currency:'INR':'symbol':'1.2-2' }}</dd></div>
            </dl>

            <button
              mat-flat-button
              color="primary"
              type="button"
              class="full-btn"
              [disabled]="placing()"
              (click)="placeOrder()"
            >
              {{ placing() ? 'Reserving Stock & Creating Order…' : 'Place Order & Proceed to Payment' }}
            </button>
          </aside>
        </div>
      }
    } @else {
      <!-- Step 2: Sandbox Online Payment Simulation -->
      <section class="surface-panel sandbox-panel">
        <div class="sandbox-banner">
          <span class="mono sandbox-badge">SANDBOX PAYMENT SIMULATION</span>
          <span class="sub">No real card numbers, UPI PINs, or bank credentials are collected or stored.</span>
        </div>

        <div class="order-confirm-head">
          <div>
            <span class="eyebrow">Order Reserved</span>
            <h2>Order {{ placedOrder()!.orderNumber }}</h2>
          </div>
          <agri-status-badge [status]="placedOrder()!.status"></agri-status-badge>
        </div>

        <p class="pay-amount">
          Amount Payable: {{ placedOrder()!.totalAmount | currency:'INR':'symbol':'1.2-2' }}
        </p>

        @if (!paymentResult()) {
          <div class="method-grid">
            @for (m of methods; track m.value) {
              <label class="method-opt" [class.selected]="selectedMethod === m.value">
                <input type="radio" name="method" [value]="m.value" [(ngModel)]="selectedMethod" />
                <span>{{ m.label }}</span>
              </label>
            }
          </div>

          <div class="sim-actions">
            <button
              mat-flat-button
              color="primary"
              type="button"
              [disabled]="paying()"
              (click)="simulatePayment('SUCCESS')"
            >
              {{ paying() ? 'Processing…' : 'Complete Sandbox Payment (Success)' }}
            </button>
            <button
              type="button"
              class="btn-danger-solid"
              [disabled]="paying()"
              (click)="simulatePayment('FAILED')"
            >
              Simulate Payment Failure
            </button>
          </div>
        } @else {
          <div class="result-box" [class.failed]="paymentResult()!.status === 'FAILED'">
            <agri-status-badge [status]="paymentResult()!.status === 'SUCCESS' ? 'VERIFIED' : 'REJECTED'" [label]="paymentResult()!.status"></agri-status-badge>
            <p class="mono">Transaction Ref: {{ paymentResult()!.transactionRef }}</p>
            @if (paymentResult()!.status === 'SUCCESS') {
              <p>Payment confirmed! Your order is now CONFIRMED and farmers have been notified via Kafka.</p>
              <a routerLink="/shop/orders" class="btn-link-olive">Track My Order →</a>
            } @else {
              <p>Payment failed ({{ paymentResult()!.failureReason }}). Reserved stock has been released back to inventory — please place a new order.</p>
              <div class="sim-actions">
                <a routerLink="/shop/browse" class="btn-link-olive">Place New Order</a>
                <a routerLink="/shop/orders" class="btn-link-outline">View Orders</a>
              </div>
            }
          </div>
        }
      </section>
    }
  `,
  styles: [`
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.9rem; }
    .checkout-grid { display: grid; grid-template-columns: 1.35fr 0.9fr; gap: 1.5rem; align-items: start; }
    .panel { padding: 1.5rem; display: grid; gap: 1rem; }
    .panel-head { display: flex; justify-content: space-between; align-items: center; }
    .panel h2 { font-size: 1.2rem; }
    .add-addr-link { font-size: 0.85rem; font-weight: 600; }
    .addr-options { display: grid; gap: 0.65rem; }
    .addr-opt { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.85rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; cursor: pointer; }
    .addr-opt.selected { border-color: var(--agri-olive); background: var(--agri-olive-soft); }
    .addr-opt p { font-size: 0.84rem; color: var(--agri-muted); margin-top: 0.2rem; }
    .addr-textarea, .notes-input { width: 100%; padding: 0.55rem 0.75rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; font-family: var(--font-sans); font-size: 0.9rem; }
    .notes-label { display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.82rem; font-weight: 600; color: var(--agri-muted); }
    .mini-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; font-size: 0.9rem; }
    .mini-list li { display: flex; justify-content: space-between; gap: 0.75rem; }
    .totals { border-top: 1px solid var(--agri-border); padding-top: 0.85rem; margin: 0; display: grid; gap: 0.55rem; }
    .totals div { display: flex; justify-content: space-between; font-size: 0.92rem; }
    .totals .grand { font-size: 1.08rem; font-weight: 700; border-top: 1px solid var(--agri-border); padding-top: 0.5rem; }
    .full-btn { width: 100%; height: 44px; }
    .sandbox-panel { padding: 1.75rem; max-width: 720px; display: grid; gap: 1.1rem; }
    .sandbox-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: var(--status-pending-bg); border: 1px solid #e2cfa1; border-radius: 4px; }
    .sandbox-badge { font-size: 0.72rem; font-weight: 700; color: var(--status-pending-ink); }
    .order-confirm-head { display: flex; justify-content: space-between; align-items: center; }
    .order-confirm-head h2 { font-family: var(--font-sans); font-weight: 600; font-size: 1.35rem; margin: 0.2rem 0 0; letter-spacing: -0.01em; color: var(--agri-charcoal); }
    .pay-amount { font-family: var(--font-sans); font-size: 1.35rem; font-weight: 600; color: var(--agri-olive); }
    .method-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; }
    .method-opt { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 0.9rem; }
    .method-opt.selected { border-color: var(--agri-olive); background: var(--agri-olive-soft); }
    .sim-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .result-box { padding: 1.25rem; background: var(--status-verified-bg); border: 1px solid #c2d4ba; border-radius: 4px; display: grid; gap: 0.65rem; justify-items: start; }
    .result-box.failed { background: var(--status-rejected-bg); border-color: #e3b9a8; }
    .empty-box { padding: 2rem; display: grid; gap: 0.75rem; justify-items: start; }
    @media (max-width: 860px) { .checkout-grid, .method-grid { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userApi = inject(UserApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly paymentApi = inject(PaymentApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly placing = signal(false);
  readonly paying = signal(false);
  readonly error = signal<string | null>(null);
  readonly cart = signal<CartResponse | null>(null);
  readonly addresses = signal<Address[]>([]);
  readonly placedOrder = signal<OrderResponse | null>(null);
  readonly paymentResult = signal<PaymentResponse | null>(null);

  selectedAddressId: number | null = null;
  manualAddress = '';
  notes = '';
  selectedMethod: PaymentMethod = 'SANDBOX_UPI';

  private orderIdempotencyKey = crypto.randomUUID();
  private paymentIdempotencyKey = crypto.randomUUID();

  readonly methods: Array<{ value: PaymentMethod; label: string }> = [
    { value: 'SANDBOX_UPI', label: 'Sandbox UPI' },
    { value: 'SANDBOX_CARD', label: 'Sandbox Card' },
    { value: 'SANDBOX_NETBANKING', label: 'Sandbox NetBanking' },
    { value: 'COD', label: 'Cash on Delivery (COD)' }
  ];

  ngOnInit(): void {
    const orderIdParam = Number(this.route.snapshot.queryParamMap.get('orderId'));
    if (orderIdParam > 0) {
      this.orderApi.getOrder(orderIdParam).subscribe({
        next: (order) => {
          if (order.status !== 'PENDING_PAYMENT') {
            this.error.set(`Order ${order.orderNumber} is not awaiting payment (current status: ${formatStatusLabel(order.status)}).`);
          } else {
            this.placedOrder.set(order);
          }
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(extractErrorMessage(err, 'Unable to load order for payment.'));
          this.loading.set(false);
        }
      });
      return;
    }

    this.orderApi.getCart().subscribe({
      next: (c) => {
        this.cart.set(c);
        this.userApi.listAddresses().subscribe({
          next: (list) => {
            this.addresses.set(list);
            const def = list.find((a) => a.isDefault) ?? list[0];
            if (def) this.selectedAddressId = def.id;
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

  placeOrder(): void {
    let shippingText = this.manualAddress.trim();
    if (this.addresses().length > 0) {
      const chosen = this.addresses().find((a) => a.id === this.selectedAddressId);
      if (!chosen) {
        this.snackBar.open('Please select a delivery address.', 'Close', { duration: 3000 });
        return;
      }
      shippingText = `${chosen.recipientName} (${chosen.phone}), ${chosen.line1}${chosen.line2 ? ', ' + chosen.line2 : ''}, ${chosen.city}, ${chosen.state} ${chosen.postalCode}`;
    }
    if (!shippingText) {
      this.snackBar.open('Delivery address is required.', 'Close', { duration: 3000 });
      return;
    }

    this.placing.set(true);
    this.error.set(null);
    this.orderApi.placeOrder(shippingText, this.notes || undefined, this.orderIdempotencyKey).subscribe({
      next: (order) => {
        this.placedOrder.set(order);
        this.placing.set(false);
        this.snackBar.open(`Order ${order.orderNumber} reserved!`, 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.placing.set(false);
        this.orderIdempotencyKey = crypto.randomUUID();
        this.error.set(extractErrorMessage(err, 'Unable to place order.'));
      }
    });
  }

  simulatePayment(outcome: 'SUCCESS' | 'FAILED'): void {
    const order = this.placedOrder();
    if (!order) return;
    this.paying.set(true);
    this.paymentApi.initiate(order.id, this.selectedMethod, this.paymentIdempotencyKey).subscribe({
      next: (initiated) => {
        const reason = outcome === 'FAILED' ? 'Simulated sandbox payment decline' : undefined;
        this.paymentApi.confirm(initiated.id, outcome, reason).subscribe({
          next: (confirmed) => {
            this.paymentResult.set(confirmed);
            this.paying.set(false);
            this.orderApi.getOrder(order.id).subscribe({ next: (o) => this.placedOrder.set(o), error: () => {} });
          },
          error: (err) => {
            this.paying.set(false);
            this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
          }
        });
      },
      error: (err) => {
        this.paying.set(false);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  retryPayment(): void {
    this.paymentIdempotencyKey = crypto.randomUUID();
    this.paymentResult.set(null);
  }
}

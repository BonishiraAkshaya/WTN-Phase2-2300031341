import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrderApiService } from '../../core/services/order-api.service';
import { CartResponse } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'agri-cart-page',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatSnackBarModule, LoadingStateComponent, EmptyStateComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Customer Storefront</span>
        <h1>Shopping Cart</h1>
        <p class="sub">Review produce quantities, live stock availability, and order totals.</p>
      </div>
      <a routerLink="/shop/browse" class="btn-link-outline">Continue Shopping</a>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading your shopping cart…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (!cart() || cart()!.items.length === 0) {
      <agri-empty-state
        icon="shopping_bag"
        title="Your cart is empty"
        description="Browse fresh harvests from verified Indian farmers and add items to your cart."
      >
        <a routerLink="/shop/browse" class="btn-link-olive">Browse Marketplace</a>
      </agri-empty-state>
    } @else {
      <div class="cart-grid">
        <section class="surface-panel lines-panel">
          @for (item of cart()!.items; track item.productId) {
            <article class="cart-line">
              <img [src]="item.imageUrl || '/images/produce-editorial.jpg'" [alt]="item.productName" />
              <div class="line-info">
                <h3><a [routerLink]="['/shop/products', item.productId]">{{ item.productName }}</a></h3>
                <p class="unit-price">{{ item.unitPrice | currency:'INR':'symbol':'1.2-2' }} / {{ item.unit }}</p>
                @if (!item.inStock) {
                  <p class="stock-warn">Only {{ item.availableStock }} available right now</p>
                }
              </div>

              <div class="qty-controls">
                <button type="button" class="qty-btn" [disabled]="busyId() === item.productId" (click)="changeQty(item.productId, item.quantity - 1)" aria-label="Decrease quantity">−</button>
                <span class="mono qty-val">{{ item.quantity }}</span>
                <button type="button" class="qty-btn" [disabled]="busyId() === item.productId" (click)="changeQty(item.productId, item.quantity + 1)" aria-label="Increase quantity">+</button>
              </div>

              <div class="line-total">
                <span>{{ item.lineTotal | currency:'INR':'symbol':'1.2-2' }}</span>
                <button type="button" class="remove-btn" [disabled]="busyId() === item.productId" (click)="remove(item.productId)">Remove</button>
              </div>
            </article>
          }
        </section>

        <aside class="surface-panel summary-panel">
          <span class="eyebrow">Order Summary</span>
          <h2>Totals (INR)</h2>
          <dl class="totals">
            <div>
              <dt>Items ({{ cart()!.totalUnits }})</dt>
              <dd>{{ cart()!.subtotalAmount | currency:'INR':'symbol':'1.2-2' }}</dd>
            </div>
            <div>
              <dt>Delivery Fee</dt>
              <dd>{{ cart()!.deliveryFee === 0 ? 'FREE' : (cart()!.deliveryFee | currency:'INR':'symbol':'1.2-2') }}</dd>
            </div>
            <div class="grand">
              <dt>Total Payable</dt>
              <dd>{{ cart()!.totalAmount | currency:'INR':'symbol':'1.2-2' }}</dd>
            </div>
          </dl>
          <p class="free-note">Orders of ₹500.00 or more qualify for free farm-gate delivery.</p>
          <a routerLink="/shop/checkout" class="btn-link-olive checkout-btn">Proceed to Checkout →</a>
        </aside>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    h1 { font-size: 2rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .cart-grid { display: grid; grid-template-columns: 1.5fr 0.85fr; gap: 1.5rem; align-items: start; }
    .lines-panel { padding: 0.5rem 1.25rem; }
    .cart-line { display: grid; grid-template-columns: 76px 1fr auto auto; gap: 1rem; align-items: center; padding: 1rem 0; border-bottom: 1px solid var(--agri-border); }
    .cart-line:last-child { border-bottom: none; }
    .cart-line img { width: 76px; height: 60px; object-fit: cover; border-radius: 4px; border: 1px solid var(--agri-border); }
    .line-info h3 { font-size: 1.05rem; margin-bottom: 0.2rem; }
    .line-info h3 a { color: var(--agri-charcoal); }
    .unit-price { font-size: 0.82rem; color: var(--agri-muted); }
    .stock-warn { font-size: 0.78rem; color: var(--agri-terracotta); font-weight: 600; margin-top: 0.2rem; }
    .qty-controls { display: inline-flex; align-items: center; border: 1px solid var(--agri-border-strong); border-radius: 4px; }
    .qty-btn { width: 30px; height: 30px; background: var(--agri-ivory); border: none; cursor: pointer; font-weight: 700; }
    .qty-val { padding: 0 0.75rem; font-size: 0.9rem; font-weight: 600; }
    .line-total { text-align: right; display: flex; flex-direction: column; gap: 0.25rem; }
    .line-total span { font-weight: 600; }
    .remove-btn { background: none; border: none; color: var(--agri-terracotta); font-size: 0.78rem; font-weight: 600; cursor: pointer; padding: 0; }
    .summary-panel { padding: 1.5rem; }
    .summary-panel h2 { font-size: 1.35rem; margin: 0.3rem 0 1rem; }
    .totals { display: grid; gap: 0.7rem; margin: 0; padding-bottom: 1rem; border-bottom: 1px solid var(--agri-border); }
    .totals div { display: flex; justify-content: space-between; font-size: 0.92rem; }
    .totals .grand { font-size: 1.08rem; font-weight: 700; padding-top: 0.5rem; border-top: 1px solid var(--agri-border); }
    .free-note { font-size: 0.8rem; color: var(--agri-muted); margin: 0.85rem 0 1.25rem; }
    .checkout-btn { width: 100%; justify-content: center; }
    @media (max-width: 860px) {
      .cart-grid { grid-template-columns: 1fr; }
      .cart-line { grid-template-columns: 64px 1fr; }
    }
  `]
})
export class CartPageComponent implements OnInit {
  private readonly orderApi = inject(OrderApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly busyId = signal<number | null>(null);
  readonly cart = signal<CartResponse | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.orderApi.getCart().subscribe({
      next: (c) => {
        this.cart.set(c);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  changeQty(productId: number, qty: number): void {
    this.busyId.set(productId);
    this.orderApi.updateCartQty(productId, qty).subscribe({
      next: (c) => {
        this.cart.set(c);
        this.busyId.set(null);
      },
      error: (err) => {
        this.busyId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }

  remove(productId: number): void {
    this.busyId.set(productId);
    this.orderApi.removeCartItem(productId).subscribe({
      next: (c) => {
        this.cart.set(c);
        this.busyId.set(null);
        this.snackBar.open('Item removed from cart.', 'Close', { duration: 2500 });
      },
      error: (err) => {
        this.busyId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }
}

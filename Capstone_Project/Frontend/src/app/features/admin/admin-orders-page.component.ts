import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { OrderApiService } from '../../core/services/order-api.service';
import { PaymentApiService } from '../../core/services/payment-api.service';
import { OrderResponse, PaymentResponse } from '../../core/models/order.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { formatStatusLabel } from '../../core/utils/format-label.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-admin-orders-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, MatTableModule, LoadingStateComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Platform Governance</span>
        <h1>Orders &amp; Sandbox Payments</h1>
        <p class="sub">Audit marketplace order lifecycle and simulated payment transactions.</p>
      </div>
      <div class="filter-tabs">
        <button type="button" class="tab-btn" [class.active]="tab() === 'ORDERS'" (click)="tab.set('ORDERS')">
          Orders ({{ orders().length }})
        </button>
        <button type="button" class="tab-btn" [class.active]="tab() === 'PAYMENTS'" (click)="tab.set('PAYMENTS')">
          Payments ({{ payments().length }})
        </button>
      </div>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading platform order & payment audit data…"></agri-loading-state>
    } @else if (error()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ error() }}</span>
      </div>
    } @else if (tab() === 'ORDERS') {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="orders()" class="data-table">
          <ng-container matColumnDef="order">
            <th mat-header-cell *matHeaderCellDef>Order</th>
            <td mat-cell *matCellDef="let o" class="mono">{{ o.orderNumber }}</td>
          </ng-container>
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>Customer ID</th>
            <td mat-cell *matCellDef="let o" class="mono">#{{ o.customerId }}</td>
          </ng-container>
          <ng-container matColumnDef="total">
            <th mat-header-cell *matHeaderCellDef>Total</th>
            <td mat-cell *matCellDef="let o">{{ o.totalAmount | currency:'INR':'symbol':'1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let o">
              <agri-status-badge [status]="o.status === 'DELIVERED' || o.status === 'CONFIRMED' ? 'VERIFIED' : (o.status === 'CANCELLED' || o.status === 'PAYMENT_FAILED' ? 'REJECTED' : 'PENDING')" [label]="o.status"></agri-status-badge>
            </td>
          </ng-container>
          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef>Created</th>
            <td mat-cell *matCellDef="let o" class="mono">{{ o.createdAt | date:'short' }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="orderCols"></tr>
          <tr mat-row *matRowDef="let row; columns: orderCols;"></tr>
        </table>
      </section>
    } @else {
      <section class="surface-panel table-scroll">
        <table mat-table [dataSource]="payments()" class="data-table">
          <ng-container matColumnDef="tx">
            <th mat-header-cell *matHeaderCellDef>Transaction Ref</th>
            <td mat-cell *matCellDef="let p" class="mono">{{ p.transactionRef }}</td>
          </ng-container>
          <ng-container matColumnDef="order">
            <th mat-header-cell *matHeaderCellDef>Order</th>
            <td mat-cell *matCellDef="let p" class="mono">{{ p.orderNumber }}</td>
          </ng-container>
          <ng-container matColumnDef="method">
            <th mat-header-cell *matHeaderCellDef>Method (Mode)</th>
            <td mat-cell *matCellDef="let p">{{ formatLabel(p.paymentMethod) }} ({{ p.providerMode }})</td>
          </ng-container>
          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>Amount</th>
            <td mat-cell *matCellDef="let p">{{ p.amount | currency:'INR':'symbol':'1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let p">
              <agri-status-badge [status]="p.status === 'SUCCESS' ? 'VERIFIED' : (p.status === 'FAILED' ? 'REJECTED' : 'PENDING')" [label]="p.status"></agri-status-badge>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="paymentCols"></tr>
          <tr mat-row *matRowDef="let row; columns: paymentCols;"></tr>
        </table>
      </section>
    }
  `,
  styles: [`
    .page-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    h1 { font-size: 1.9rem; margin: 0.25rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.92rem; }
    .filter-tabs { display: flex; gap: 0.4rem; }
    .tab-btn { padding: 0.42rem 0.78rem; border: 1px solid var(--agri-border-strong); border-radius: 4px; background: var(--agri-surface); font-family: var(--font-mono); font-size: 0.74rem; font-weight: 600; color: var(--agri-muted); cursor: pointer; }
    .tab-btn.active { background: var(--agri-olive); border-color: var(--agri-olive); color: #fff; }
    .data-table { width: 100%; }
  `]
})
export class AdminOrdersPageComponent implements OnInit {
  private readonly orderApi = inject(OrderApiService);
  private readonly paymentApi = inject(PaymentApiService);

  readonly orderCols = ['order', 'customer', 'total', 'status', 'createdAt'];
  readonly paymentCols = ['tx', 'order', 'method', 'amount', 'status'];

  readonly tab = signal<'ORDERS' | 'PAYMENTS'>('ORDERS');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly orders = signal<OrderResponse[]>([]);
  readonly payments = signal<PaymentResponse[]>([]);

  ngOnInit(): void {
    this.orderApi.listAllAdmin().subscribe({
      next: (oList) => {
        this.orders.set(oList);
        this.paymentApi.listAllAdmin().subscribe({
          next: (pList) => {
            this.payments.set(pList);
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

  formatLabel(status: string): string {
    return formatStatusLabel(status);
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { OrderApiService } from '../core/services/order-api.service';
import { NotificationApiService } from '../core/services/notification-api.service';
import { BrandMarkComponent } from '../shared/components/brand-mark.component';

@Component({
  selector: 'agri-customer-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandMarkComponent],
  template: `
    <div class="customer-shell">
      <div class="store-top">
        <div class="container top-row">
          <a routerLink="/shop/browse" class="brand-link">
            <agri-brand-mark></agri-brand-mark>
          </a>
          <span class="portal-tag">Customer Storefront</span>
          <div class="top-right">
            <span class="user-pill">
              <span class="material-symbols-outlined">person</span>
              <span>{{ auth.user()?.fullName }}</span>
            </span>
            <button type="button" class="btn-link-outline btn-sm" (click)="auth.logout()">Sign Out</button>
          </div>
        </div>

        <div class="subnav-wrap">
          <nav class="container subnav" aria-label="Customer storefront navigation">
            <a routerLink="/shop/browse" routerLinkActive="active">
              <span class="material-symbols-outlined">storefront</span> Marketplace
            </a>
            <a routerLink="/shop/cart" routerLinkActive="active">
              <span class="material-symbols-outlined">shopping_bag</span> Cart
              @if (orderApi.cartCount() > 0) {
                <span class="nav-badge mono">{{ orderApi.cartCount() }}</span>
              }
            </a>
            <a routerLink="/shop/orders" routerLinkActive="active">
              <span class="material-symbols-outlined">local_shipping</span> Orders
            </a>
            <a routerLink="/shop/notifications" routerLinkActive="active">
              <span class="material-symbols-outlined">notifications</span> Notifications
              @if (notificationApi.unreadCountSignal() > 0) {
                <span class="nav-badge mono">{{ notificationApi.unreadCountSignal() }}</span>
              }
            </a>
            <a routerLink="/shop/addresses" routerLinkActive="active">
              <span class="material-symbols-outlined">location_on</span> Addresses
            </a>
            <a routerLink="/shop/profile" routerLinkActive="active">
              <span class="material-symbols-outlined">manage_accounts</span> Profile
            </a>
          </nav>
        </div>
      </div>

      <main class="container customer-main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .customer-shell {
      min-height: 100vh;
      background: var(--agri-ivory);
    }
    .store-top {
      background: var(--agri-surface);
      border-bottom: 1px solid var(--agri-border);
    }
    .top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: 66px;
    }
    .brand-link { text-decoration: none; }
    .portal-tag {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--agri-muted);
      padding: 0.25rem 0.6rem;
      background: var(--agri-ivory);
      border: 1px solid var(--agri-border);
      border-radius: 3px;
    }
    .top-right {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .user-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--agri-charcoal);
    }
    .btn-sm { padding: 0.42rem 0.85rem; font-size: 0.82rem; }
    .subnav-wrap {
      border-top: 1px solid var(--agri-border);
      background: var(--agri-ivory-deep);
    }
    .subnav {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      overflow-x: auto;
      white-space: nowrap;
    }
    .subnav a {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.75rem 0.95rem;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--agri-muted);
      text-decoration: none;
      border-bottom: 2px solid transparent;
    }
    .subnav a .material-symbols-outlined { font-size: 18px; }
    .subnav a:hover { color: var(--agri-charcoal); }
    .subnav a.active {
      color: var(--agri-olive);
      border-bottom-color: var(--agri-olive);
      background: rgba(255, 255, 255, 0.55);
    }
    .nav-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 999px;
      background: var(--agri-terracotta);
      color: #ffffff;
      font-size: 0.7rem;
      font-weight: 700;
    }
    .customer-main {
      padding-top: 2rem;
      padding-bottom: 3.5rem;
    }
    @media (max-width: 720px) {
      .portal-tag, .user-pill span:last-child { display: none; }
    }
  `]
})
export class CustomerLayoutComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly orderApi = inject(OrderApiService);
  readonly notificationApi = inject(NotificationApiService);

  ngOnInit(): void {
    this.orderApi.getCart().subscribe({ error: () => {} });
    this.notificationApi.unreadCount().subscribe({ error: () => {} });
  }
}

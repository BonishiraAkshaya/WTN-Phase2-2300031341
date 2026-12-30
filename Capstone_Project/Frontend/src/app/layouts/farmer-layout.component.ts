import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { NotificationApiService } from '../core/services/notification-api.service';
import { BrandMarkComponent } from '../shared/components/brand-mark.component';

@Component({
  selector: 'agri-farmer-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandMarkComponent],
  template: `
    <div class="farmer-shell">
      <aside class="farmer-rail" [class.open]="railOpen()" aria-label="Farmer workspace sidebar">
        <div class="rail-brand">
          <agri-brand-mark [inverted]="true"></agri-brand-mark>
          <span class="rail-role">Farmer Operations</span>
        </div>

        <nav class="rail-nav">
          <span class="rail-section">Workspace</span>
          <a routerLink="/farmer/overview" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">dashboard</span> Overview
          </a>
          <a routerLink="/farmer/profile" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">agriculture</span> Farm Profile
          </a>

          <span class="rail-section">Operations</span>
          <a routerLink="/farmer/products" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">inventory_2</span> Products
          </a>
          <a routerLink="/farmer/inventory" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">warehouse</span> Inventory
          </a>
          <a routerLink="/farmer/orders" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">receipt_long</span> Orders &amp; Sales
          </a>
          <a routerLink="/farmer/notifications" routerLinkActive="active" (click)="railOpen.set(false)">
            <span class="material-symbols-outlined">notifications</span> Notifications
            @if (notificationApi.unreadCountSignal() > 0) {
              <span class="rail-badge mono">{{ notificationApi.unreadCountSignal() }}</span>
            }
          </a>
        </nav>

        <div class="rail-footer">
          <a routerLink="/" class="rail-home-link">
            <span class="material-symbols-outlined">open_in_new</span> Public Marketplace
          </a>
        </div>
      </aside>

      @if (railOpen()) {
        <div class="rail-backdrop" (click)="railOpen.set(false)"></div>
      }

      <div class="farmer-content-col">
        <header class="farmer-topbar">
          <div class="topbar-left">
            <button type="button" class="rail-toggle" (click)="railOpen.set(!railOpen())" aria-label="Toggle sidebar">
              <span class="material-symbols-outlined">menu</span>
            </button>
            <div>
              <p class="topbar-title">Farm Operations Console</p>
              <p class="topbar-sub mono">{{ auth.user()?.email }}</p>
            </div>
          </div>
          <button type="button" class="btn-link-outline btn-sm" (click)="auth.logout()">Sign Out</button>
        </header>

        <main class="farmer-main">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .farmer-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 248px 1fr;
      background: var(--agri-ivory);
    }
    .farmer-rail {
      background: var(--agri-olive);
      color: #f4f2ea;
      display: flex;
      flex-direction: column;
      padding: 1.25rem 0.9rem;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .rail-brand {
      padding: 0.25rem 0.5rem 1.25rem;
      border-bottom: 1px solid rgba(247, 245, 238, 0.16);
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .rail-role {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.11em;
      text-transform: uppercase;
      color: var(--agri-gold);
    }
    .rail-nav {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      padding-top: 1rem;
      flex: 1;
    }
    .rail-section {
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(247, 245, 238, 0.58);
      padding: 0.9rem 0.65rem 0.35rem;
    }
    .rail-nav a {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.6rem 0.7rem;
      border-radius: 4px;
      color: #e9e6dc;
      font-size: 0.9rem;
      font-weight: 500;
      text-decoration: none;
      border-left: 3px solid transparent;
    }
    .rail-nav a .material-symbols-outlined { font-size: 19px; opacity: 0.85; }
    .rail-nav a:hover {
      background: rgba(247, 245, 238, 0.08);
      color: #ffffff;
    }
    .rail-nav a.active {
      background: rgba(213, 164, 73, 0.16);
      color: #ffffff;
      font-weight: 600;
      border-left-color: var(--agri-gold);
    }
    .rail-badge {
      margin-left: auto;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--agri-gold);
      color: var(--agri-olive);
      font-size: 0.7rem;
      font-weight: 700;
    }
    .rail-footer {
      border-top: 1px solid rgba(247, 245, 238, 0.16);
      padding-top: 0.85rem;
    }
    .rail-home-link {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.65rem;
      color: #d8d5ca;
      font-size: 0.84rem;
      text-decoration: none;
    }
    .rail-home-link .material-symbols-outlined { font-size: 17px; }
    .farmer-content-col {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .farmer-topbar {
      height: 66px;
      background: var(--agri-surface);
      border-bottom: 1px solid var(--agri-border);
      padding: 0 1.75rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .topbar-left { display: flex; align-items: center; gap: 0.85rem; }
    .topbar-title { font-weight: 700; font-size: 0.96rem; color: var(--agri-charcoal); }
    .topbar-sub { font-size: 0.76rem; color: var(--agri-muted); }
    .btn-sm { padding: 0.42rem 0.85rem; font-size: 0.82rem; }
    .rail-toggle {
      display: none;
      background: none;
      border: 1px solid var(--agri-border);
      border-radius: 4px;
      padding: 0.35rem;
      cursor: pointer;
    }
    .farmer-main {
      padding: 1.75rem;
      max-width: 1120px;
      width: 100%;
    }
    .rail-backdrop { display: none; }
    @media (max-width: 900px) {
      .farmer-shell { grid-template-columns: 1fr; }
      .farmer-rail {
        position: fixed;
        left: -260px;
        width: 248px;
        z-index: 60;
        transition: left 0.2s ease;
      }
      .farmer-rail.open { left: 0; }
      .rail-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(37, 42, 36, 0.45);
        z-index: 50;
      }
      .rail-toggle { display: inline-flex; }
      .farmer-main { padding: 1.25rem; }
      .farmer-topbar { padding: 0 1rem; }
    }
  `]
})
export class FarmerLayoutComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly notificationApi = inject(NotificationApiService);
  readonly railOpen = signal(false);

  ngOnInit(): void {
    this.notificationApi.unreadCount().subscribe({ error: () => {} });
  }
}

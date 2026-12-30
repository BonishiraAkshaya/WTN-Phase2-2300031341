import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { BrandMarkComponent } from '../shared/components/brand-mark.component';

@Component({
  selector: 'agri-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandMarkComponent],
  template: `
    <div class="admin-shell">
      <header class="admin-header">
        <div class="header-left">
          <button type="button" class="rail-toggle" (click)="railOpen.set(!railOpen())" aria-label="Toggle navigation">
            <span class="material-symbols-outlined">menu</span>
          </button>
          <agri-brand-mark [inverted]="true"></agri-brand-mark>
          <span class="admin-divider" aria-hidden="true"></span>
          <span class="console-label">Administration Console</span>
        </div>
        <div class="header-right">
          <span class="admin-user mono">{{ auth.user()?.email }}</span>
          <button type="button" class="signout-btn" (click)="auth.logout()">Sign Out</button>
        </div>
      </header>

      <div class="admin-body">
        <aside class="admin-rail" [class.open]="railOpen()" aria-label="Admin navigation">
          <nav class="rail-nav">
            <span class="rail-heading">Governance</span>
            <a routerLink="/admin/farmers" routerLinkActive="active" (click)="railOpen.set(false)">
              <span class="material-symbols-outlined">verified_user</span> Farmer Verification
            </a>
            <a routerLink="/admin/users" routerLinkActive="active" (click)="railOpen.set(false)">
              <span class="material-symbols-outlined">group</span> User Management
            </a>

            <span class="rail-heading">Platform Monitor</span>
            <a routerLink="/admin/categories" routerLinkActive="active" (click)="railOpen.set(false)">
              <span class="material-symbols-outlined">category</span> Categories
            </a>
            <a routerLink="/admin/products" routerLinkActive="active" (click)="railOpen.set(false)">
              <span class="material-symbols-outlined">inventory</span> Products
            </a>
            <a routerLink="/admin/orders" routerLinkActive="active" (click)="railOpen.set(false)">
              <span class="material-symbols-outlined">monitoring</span> Orders & Payments
            </a>
          </nav>

          <div class="rail-foot">
            <span class="mono">Gateway: :8080</span>
            <span class="mono">Mode: RBAC Enforced</span>
          </div>
        </aside>

        @if (railOpen()) {
          <div class="rail-backdrop" (click)="railOpen.set(false)"></div>
        }

        <main class="admin-main">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .admin-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f2f0e8;
    }
    .admin-header {
      height: 60px;
      background: var(--agri-charcoal);
      color: #f7f5ee;
      padding: 0 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      position: sticky;
      top: 0;
      z-index: 50;
      border-bottom: 2px solid var(--agri-gold);
    }
    .header-left, .header-right {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }
    .admin-divider {
      width: 1px;
      height: 22px;
      background: rgba(247, 245, 238, 0.25);
    }
    .console-label {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #d9d6c9;
    }
    .admin-user {
      font-size: 0.78rem;
      color: #cfccc0;
    }
    .signout-btn {
      background: transparent;
      color: #f7f5ee;
      border: 1px solid rgba(247, 245, 238, 0.35);
      border-radius: 4px;
      padding: 0.35rem 0.75rem;
      font-family: var(--font-sans);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    .signout-btn:hover { background: rgba(247, 245, 238, 0.1); }
    .rail-toggle {
      display: none;
      background: none;
      border: 1px solid rgba(247, 245, 238, 0.3);
      color: #f7f5ee;
      border-radius: 4px;
      padding: 0.28rem;
      cursor: pointer;
    }
    .admin-body {
      flex: 1;
      display: grid;
      grid-template-columns: 236px 1fr;
    }
    .admin-rail {
      background: var(--agri-surface);
      border-right: 1px solid var(--agri-border);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 1rem 0.75rem;
    }
    .rail-nav { display: flex; flex-direction: column; gap: 0.18rem; }
    .rail-heading {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--agri-muted);
      padding: 0.85rem 0.6rem 0.35rem;
    }
    .rail-nav a {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.58rem 0.65rem;
      border-radius: 4px;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--agri-charcoal);
      text-decoration: none;
    }
    .rail-nav a .material-symbols-outlined { font-size: 18px; color: var(--agri-muted); }
    .rail-nav a:hover { background: var(--agri-ivory); }
    .rail-nav a.active {
      background: var(--agri-olive-soft);
      color: var(--agri-olive-dark);
    }
    .rail-nav a.active .material-symbols-outlined { color: var(--agri-olive); }
    .rail-foot {
      border-top: 1px solid var(--agri-border);
      padding: 0.75rem 0.5rem 0;
      display: grid;
      gap: 0.2rem;
      font-size: 0.72rem;
      color: var(--agri-muted);
    }
    .admin-main {
      padding: 1.75rem;
      min-width: 0;
      max-width: 1200px;
      width: 100%;
    }
    .rail-backdrop { display: none; }
    @media (max-width: 900px) {
      .admin-body { grid-template-columns: 1fr; }
      .admin-divider, .console-label, .admin-user { display: none; }
      .rail-toggle { display: inline-flex; }
      .admin-rail {
        position: fixed;
        top: 60px;
        bottom: 0;
        left: -250px;
        width: 236px;
        z-index: 60;
        transition: left 0.2s ease;
      }
      .admin-rail.open { left: 0; }
      .rail-backdrop {
        display: block;
        position: fixed;
        inset: 60px 0 0 0;
        background: rgba(37, 42, 36, 0.45);
        z-index: 50;
      }
      .admin-main { padding: 1.15rem; }
    }
  `]
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  readonly railOpen = signal(false);
}

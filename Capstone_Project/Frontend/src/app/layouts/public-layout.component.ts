import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { SessionService } from '../core/services/session.service';
import { BrandMarkComponent } from '../shared/components/brand-mark.component';

@Component({
  selector: 'agri-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, BrandMarkComponent],
  template: `
    <div class="public-shell">
      <header class="editorial-header">
        <div class="container header-inner">
          <a routerLink="/" class="brand-link" aria-label="AgriConnect Home" (click)="goHome()">
            <agri-brand-mark></agri-brand-mark>
          </a>

          <nav class="primary-nav" [class.open]="mobileOpen()" aria-label="Primary navigation">
            <a routerLink="/" [class.active]="activeNav() === 'home'" (click)="goHome()">Home</a>
            <a routerLink="/marketplace" [class.active]="activeNav() === 'marketplace'" (click)="mobileOpen.set(false)">Marketplace</a>
            <a href="#categories" [class.active]="activeNav() === 'categories'" (click)="scrollToSection($event, 'categories')">Categories</a>
            <a href="#farmers" [class.active]="activeNav() === 'farmers'" (click)="scrollToSection($event, 'farmers')">Farmers</a>
          </nav>

          <div class="header-actions">
            @if (auth.isAuthenticated()) {
              <a [routerLink]="auth.getHomeRouteForRole(auth.role())" class="btn-link-olive">Open Portal</a>
            } @else {
              <a routerLink="/auth/login" class="nav-signin">Sign In</a>
              <a routerLink="/auth/register" class="btn-link-olive" (click)="session.promptRegister($event, 'CUSTOMER')">Join Marketplace</a>
            }
            <button type="button" class="menu-btn" (click)="mobileOpen.set(!mobileOpen())" aria-label="Toggle menu">
              <span class="material-symbols-outlined">{{ mobileOpen() ? 'close' : 'menu' }}</span>
            </button>
          </div>
        </div>
      </header>

      <main class="public-main">
        <router-outlet></router-outlet>
      </main>

      <footer class="editorial-footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <agri-brand-mark [inverted]="true"></agri-brand-mark>
            <p class="footer-copy">
              Direct agricultural commerce connecting verified growers with households, retailers, and
              wholesalers across India.
            </p>
          </div>
          <div>
            <h4>Marketplace</h4>
            <ul>
              <li><a href="#categories" (click)="scrollToSection($event, 'categories')">Produce Categories</a></li>
              <li><a href="#farmers" (click)="scrollToSection($event, 'farmers')">Discover Farmers</a></li>
              <li><a routerLink="/auth/register" [queryParams]="{ role: 'FARMER' }" (click)="session.promptRegister($event, 'FARMER')">Sell on AgriConnect</a></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><a routerLink="/auth/login">Sign In</a></li>
              <li><a routerLink="/auth/register" (click)="session.promptRegister($event, 'CUSTOMER')">Register as Customer</a></li>
              <li><a routerLink="/auth/register" [queryParams]="{ role: 'FARMER' }" (click)="session.promptRegister($event, 'FARMER')">Register as Farmer</a></li>
            </ul>
          </div>
          <div>
            <h4>Project Info</h4>
            <p class="footer-meta">Wipro TalentNext Phase 2 Capstone</p>
            <p class="footer-meta mono">Bonishira Akshaya · 2300031341</p>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© 2026 AgriConnect. All product pricing and orders backed by live Spring Boot microservices.</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .public-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--agri-ivory);
    }
    .editorial-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(247, 245, 238, 0.96);
      border-bottom: 1px solid var(--agri-border);
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 70px;
      gap: 1.5rem;
    }
    .brand-link { text-decoration: none; }
    .primary-nav {
      display: flex;
      align-items: center;
      gap: 1.75rem;
    }
    .primary-nav a {
      font-size: 0.92rem;
      font-weight: 600;
      color: var(--agri-muted);
      text-decoration: none;
      padding: 0.25rem 0;
      border-bottom: 2px solid transparent;
    }
    .primary-nav a:hover, .primary-nav a.active {
      color: var(--agri-olive);
      border-bottom-color: var(--agri-gold);
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .nav-signin {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--agri-charcoal);
      text-decoration: none;
    }
    .menu-btn {
      display: none;
      background: none;
      border: 1px solid var(--agri-border);
      border-radius: 4px;
      padding: 0.35rem;
      color: var(--agri-charcoal);
      cursor: pointer;
    }
    .public-main { flex: 1; }
    .editorial-footer {
      background: var(--agri-olive-dark);
      color: #e6e3d8;
      padding: 3.5rem 0 1.5rem;
      margin-top: 4rem;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1.2fr;
      gap: 2.5rem;
      padding-bottom: 2.5rem;
      border-bottom: 1px solid rgba(247, 245, 238, 0.14);
    }
    .footer-copy {
      margin-top: 1rem;
      font-size: 0.9rem;
      color: #cfccc0;
      max-width: 320px;
    }
    h4 {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--agri-gold);
      margin: 0 0 0.85rem;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.5rem;
    }
    ul a {
      color: #e6e3d8;
      font-size: 0.9rem;
    }
    .footer-meta {
      font-size: 0.86rem;
      color: #cfccc0;
      margin-bottom: 0.35rem;
    }
    .footer-bottom {
      padding-top: 1.25rem;
      font-size: 0.8rem;
      color: #b7b4a8;
    }
    @media (max-width: 900px) {
      .primary-nav {
        display: none;
        position: absolute;
        top: 70px;
        left: 0;
        right: 0;
        flex-direction: column;
        align-items: flex-start;
        padding: 1rem 1.25rem;
        background: var(--agri-ivory);
        border-bottom: 1px solid var(--agri-border);
      }
      .primary-nav.open { display: flex; }
      .menu-btn { display: inline-flex; }
      .nav-signin { display: none; }
      .footer-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 540px) {
      .header-inner { gap: 0.5rem; }
      .header-actions { gap: 0.5rem; }
      .footer-grid { grid-template-columns: 1fr; }
      .header-actions .btn-link-olive { padding: 0.42rem 0.7rem; font-size: 0.8rem; white-space: nowrap; }
    }
  `]
})
export class PublicLayoutComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly auth = inject(AuthService);
  readonly session = inject(SessionService);
  readonly mobileOpen = signal(false);
  readonly activeNav = signal<'home' | 'marketplace' | 'categories' | 'farmers'>('home');

  ngOnInit(): void {
    this.syncActiveFromUrl(this.router.url);
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((e) => this.syncActiveFromUrl(e.urlAfterRedirects));
  }

  goHome(): void {
    this.mobileOpen.set(false);
    this.activeNav.set('home');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  scrollToSection(event: Event, id: 'categories' | 'farmers'): void {
    event.preventDefault();
    this.mobileOpen.set(false);
    this.activeNav.set(id);
    const scrollFn = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    if (this.router.url.split('#')[0] === '/' || this.router.url === '') {
      scrollFn();
    } else {
      this.router.navigate(['/'], { fragment: id }).then(() => setTimeout(scrollFn, 80));
    }
  }

  private syncActiveFromUrl(url: string): void {
    if (url.startsWith('/marketplace')) {
      this.activeNav.set('marketplace');
    } else if (url.includes('#categories')) {
      this.activeNav.set('categories');
    } else if (url.includes('#farmers')) {
      this.activeNav.set('farmers');
    } else {
      this.activeNav.set('home');
    }
  }
}

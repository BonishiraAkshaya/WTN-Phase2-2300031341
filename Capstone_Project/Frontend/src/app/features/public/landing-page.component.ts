import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { Category, Product } from '../../core/models/catalog.models';

@Component({
  selector: 'agri-landing-page',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <!-- Full-Width Agricultural Field & Harvest Basket Hero -->
    <section class="hero-banner">
      <img
        src="/images/hero-field-basket.webp"
        alt="Sunlit Indian agricultural field rows with a woven bamboo harvest basket of fresh vegetables"
        class="hero-bg-img"
      />
      <div class="hero-scrim"></div>

      <div class="container hero-inner">
        <div class="hero-copy">
          <div class="eyebrow-row">
            <svg class="botanical-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M12 21V9M12 9C12 5.5 15 3 19 3c0 4-2.5 7-7 6Zm0 4c0-3.5-3-6-7-6 0 4 2.5 7 7 6Z" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="hero-eyebrow">Direct Farm-to-Buyer Marketplace</span>
          </div>
          <h1>Honest harvests, traded directly from grower to table.</h1>
          <p class="hero-lead">
            AgriConnect connects verified Indian farmers directly with households, retailers, and
            wholesalers — transparent pricing, clear provenance, and real-time harvest availability.
          </p>
          <div class="hero-cta">
            <a routerLink="/marketplace" class="btn-hero-primary">Browse Fresh Harvests</a>
            <a
              routerLink="/auth/register"
              class="btn-hero-secondary"
              (click)="session.promptRegister($event, 'CUSTOMER')"
            >
              Register as Customer / Farmer
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Live Product Cards Overlapping the Hero -->
    <section class="overlap-strip">
      <div class="container">
        <div class="overlap-head">
          <span class="overlap-label">Fresh From Verified Farms</span>
          <a routerLink="/marketplace" class="overlap-link">View all 36+ listings &rarr;</a>
        </div>

        @if (featured().length > 0) {
          <div class="overlap-grid">
            @for (item of featured(); track item.id) {
              <a [routerLink]="['/marketplace/products', item.id]" class="overlap-card">
                <div class="overlap-img-box">
                  <img
                    [src]="item.imageUrl || '/images/produce-editorial.webp'"
                    [alt]="item.name"
                    loading="lazy"
                  />
                  @if (item.organic) {
                    <span class="organic-pill mono">ORGANIC</span>
                  }
                </div>
                <div class="overlap-body">
                  <span class="cat-mini">{{ item.categoryName }}</span>
                  <h3>{{ item.name }}</h3>
                  <p class="farm-mini">{{ item.farmerName }} &middot; {{ item.originState }}</p>
                  <div class="price-line">
                    <strong>{{ item.unitPrice | currency:'INR':'symbol':'1.2-2' }}</strong>
                    <span>/ {{ item.unit }}</span>
                  </div>
                </div>
              </a>
            }
          </div>
        }
      </div>
    </section>

    <!-- Botanical Divider + 6 Core Categories -->
    <section id="categories" class="section anchor-sec">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow-row dark">
              <svg class="botanical-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path d="M12 22V6M12 10c3 0 6-2 6-5-3 0-6 2-6 5Zm0 5c-3 0-6-2-6-5 3 0 6 2 6 5Zm0 5c3 0 6-2 6-5-3 0-6 2-6 5Z" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="eyebrow">Live Agricultural Catalogue</span>
            </div>
            <h2>Explore six core harvest categories</h2>
          </div>
          <a routerLink="/marketplace" class="btn-link-outline">Open Full Marketplace</a>
        </div>

        <div class="category-grid">
          @for (cat of categories(); track cat.id; let i = $index) {
            <a [routerLink]="['/marketplace']" [queryParams]="{ categoryId: cat.id }" class="category-card">
              <span class="mono cat-num">0{{ i + 1 }}</span>
              <h3>{{ cat.name }}</h3>
              <p>{{ cat.description }}</p>
              <span class="cat-cta">Explore &rarr;</span>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- Alternating Editorial Band 1: Direct Grower Discovery -->
    <section id="farmers" class="section editorial-band anchor-sec">
      <div class="container split-feature">
        <div class="split-image">
          <img
            src="/images/produce-editorial.webp"
            alt="Terracotta bowls of golden lentils, chickpeas, red chilies, turmeric roots, and fresh coriander"
            loading="lazy"
          />
        </div>
        <div class="split-copy">
          <span class="eyebrow">Verified Provenance</span>
          <h2>Every grower profile is reviewed before going live.</h2>
          <p>
            Farmers register their farm name, district, state, and growing practices inside the dedicated
            Farmer Operations workspace. Platform administrators verify each submission before approval so
            buyers know who grew their food.
          </p>
          <div class="workflow-notes">
            <div class="wf-row">
              <span class="wf-dot"></span>
              <span><strong>Direct Trade:</strong> Transparent farm-gate pricing in INR without middleman markups.</span>
            </div>
            <div class="wf-row">
              <span class="wf-dot"></span>
              <span><strong>Live Stock Control:</strong> Real-time inventory reservation prevents overselling at checkout.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Alternating Editorial Band 2: Market-Grounded AI & Role Workspaces -->
    <section class="section">
      <div class="container split-feature reverse">
        <div class="split-image">
          <img
            src="/images/hero-harvest.webp"
            alt="Sunlit organic farm rows with bamboo harvest baskets of fresh produce"
            loading="lazy"
          />
        </div>
        <div class="split-copy">
          <span class="eyebrow">Role-Focused Platform</span>
          <h2>Built distinctly for buyers, growers, and administrators.</h2>
          <p>
            Customers browse fresh produce, manage delivery addresses, and track orders; farmers manage
            catalogues, fulfill orders, and review real-time sales analytics; admins oversee verification
            and categories.
          </p>
          <div class="hero-cta">
            <a [routerLink]="auth.isAuthenticated() ? auth.getHomeRouteForRole(auth.user()?.role) : '/auth/login'" class="btn-link-olive">
              {{ auth.isAuthenticated() ? 'Go to My Workspace' : 'Sign In to Workspace' }}
            </a>
            <a routerLink="/marketplace" class="btn-link-outline">
              Browse Marketplace
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .anchor-sec { scroll-margin-top: 84px; }
    /* Full-width hero */
    .hero-banner {
      position: relative;
      min-height: 520px;
      display: flex;
      align-items: center;
      overflow: hidden;
      background: #252A24;
      color: #FFFFFF;
      padding: 68px 0 112px;
    }

    .hero-bg-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 55%;
      z-index: 0;
    }

    .hero-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        95deg,
        rgba(31, 41, 26, 0.88) 0%,
        rgba(37, 42, 36, 0.68) 48%,
        rgba(37, 42, 36, 0.18) 100%
      );
      z-index: 1;
    }

    .hero-inner {
      position: relative;
      z-index: 2;
    }

    .hero-copy {
      max-width: 600px;
    }

    .eyebrow-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
      color: var(--agri-gold);
    }

    .eyebrow-row.dark {
      color: var(--agri-olive);
      margin-bottom: 8px;
    }

    .botanical-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .hero-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .hero-copy h1 {
      font-family: var(--font-display);
      font-size: clamp(2.2rem, 4.2vw, 3.3rem);
      line-height: 1.08;
      color: #FFFFFF;
      margin-bottom: 18px;
      letter-spacing: -0.02em;
    }

    .hero-lead {
      font-size: 16px;
      line-height: 1.65;
      color: rgba(247, 245, 238, 0.9);
      margin-bottom: 26px;
    }

    .hero-cta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .btn-hero-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 24px;
      border-radius: var(--radius-sm);
      background: var(--agri-gold);
      color: var(--agri-charcoal);
      font-weight: 700;
      font-size: 14px;
      transition: background 150ms ease, transform 150ms ease;
    }

    .btn-hero-primary:hover {
      background: #e1b45c;
      transform: translateY(-1px);
    }

    .btn-hero-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 22px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(247, 245, 238, 0.55);
      background: rgba(37, 42, 36, 0.42);
      color: #FFFFFF;
      font-weight: 600;
      font-size: 14px;
      transition: background 150ms ease;
    }

    .btn-hero-secondary:hover {
      background: rgba(247, 245, 238, 0.16);
    }

    /* Overlapping Featured Products */
    .overlap-strip {
      position: relative;
      z-index: 4;
      margin-top: -64px;
      padding-bottom: 20px;
    }

    .overlap-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding: 0 2px;
    }

    .overlap-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--agri-ivory);
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
    }

    .overlap-link {
      font-size: 13px;
      font-weight: 700;
      color: var(--agri-gold);
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
    }

    .overlap-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }

    .overlap-card {
      background: #FFFFFF;
      border: 1px solid var(--agri-border);
      border-radius: var(--radius-md);
      overflow: hidden;
      box-shadow: 0 12px 28px rgba(37, 42, 36, 0.08);
      transition: transform 160ms ease, box-shadow 160ms ease;
      display: flex;
      flex-direction: column;
    }

    .overlap-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 16px 34px rgba(37, 42, 36, 0.12);
    }

    .overlap-img-box {
      position: relative;
      aspect-ratio: 5 / 4;
      background: #FAF8F2;
      overflow: hidden;
    }

    .overlap-img-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .organic-pill {
      position: absolute;
      top: 10px;
      left: 10px;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      background: var(--agri-olive);
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 600;
    }

    .overlap-body {
      padding: 13px 14px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cat-mini {
      font-size: 11px;
      font-weight: 600;
      color: var(--agri-terracotta);
    }

    .overlap-body h3 {
      font-family: var(--font-display);
      font-size: 16px;
      line-height: 1.25;
      color: var(--agri-charcoal);
    }

    .farm-mini {
      font-size: 12px;
      color: var(--agri-muted);
      margin-bottom: 4px;
    }

    .price-line {
      display: flex;
      align-items: baseline;
      gap: 4px;
      font-size: 13px;
      color: var(--agri-olive);
    }

    .price-line strong {
      font-size: 15px;
    }

    /* Sections */
    .section {
      padding: 56px 0;
    }

    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .section-head h2 {
      font-size: clamp(1.6rem, 2.5vw, 2.15rem);
    }

    .category-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .category-card {
      background: #FFFFFF;
      border: 1px solid var(--agri-border);
      border-radius: var(--radius-md);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 150ms ease, transform 150ms ease;
    }

    .category-card:hover {
      border-color: var(--agri-olive);
      transform: translateY(-2px);
    }

    .cat-num {
      font-size: 12px;
      color: var(--agri-terracotta);
      font-weight: 600;
    }

    .category-card h3 {
      font-size: 18px;
      color: var(--agri-charcoal);
    }

    .category-card p {
      font-size: 13px;
      color: var(--agri-muted);
      line-height: 1.5;
      flex: 1;
    }

    .cat-cta {
      font-size: 13px;
      font-weight: 700;
      color: var(--agri-olive);
    }

    .editorial-band {
      background: #EFECE2;
      border-top: 1px solid var(--agri-border);
      border-bottom: 1px solid var(--agri-border);
    }

    .split-feature {
      display: grid;
      grid-template-columns: 1fr 1.05fr;
      gap: 44px;
      align-items: center;
    }

    .split-feature.reverse .split-image {
      order: 2;
    }

    .split-image img {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      border-radius: var(--radius-md);
      border: 1px solid var(--agri-border);
      display: block;
    }

    .split-copy h2 {
      font-size: clamp(1.55rem, 2.5vw, 2.1rem);
      margin-bottom: 14px;
    }

    .split-copy p {
      color: var(--agri-muted);
      line-height: 1.65;
      margin-bottom: 20px;
    }

    .workflow-notes {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .wf-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 14px;
    }

    .wf-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--agri-olive);
      margin-top: 7px;
      flex-shrink: 0;
    }

    @media (max-width: 1080px) {
      .overlap-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .category-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 760px) {
      .hero-banner {
        min-height: 440px;
        padding: 48px 0 84px;
      }
      .hero-scrim {
        background: rgba(31, 41, 26, 0.78);
      }
      .overlap-strip {
        margin-top: -40px;
      }
      .overlap-grid,
      .category-grid,
      .split-feature {
        grid-template-columns: 1fr;
      }
      .split-feature.reverse .split-image {
        order: 0;
      }
    }
  `]
})
export class LandingPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly session = inject(SessionService);
  private readonly catalogApi = inject(CatalogApiService);

  readonly featured = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);

  ngOnInit(): void {
    this.catalogApi.searchProducts({ page: 0, size: 4, sort: 'newest' }).subscribe({
      next: (res) => this.featured.set(res.items),
      error: () => this.featured.set([])
    });

    this.catalogApi.listCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => this.categories.set([])
    });
  }
}

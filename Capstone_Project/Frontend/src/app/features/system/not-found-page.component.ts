import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'agri-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="sys-page">
      <div class="surface-panel sys-card">
        <span class="mono code">HTTP 404</span>
        <h1>Page not found</h1>
        <p>The requested AgriConnect route does not exist.</p>
        <a routerLink="/" class="btn-link-olive">Back to Marketplace Home</a>
      </div>
    </div>
  `,
  styles: [`
    .sys-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem; background: var(--agri-ivory); }
    .sys-card { padding: 2.5rem; max-width: 480px; width: 100%; }
    .code { font-size: 0.78rem; color: var(--agri-terracotta); font-weight: 600; }
    h1 { font-size: 2rem; margin: 0.5rem 0 0.75rem; }
    p { color: var(--agri-muted); margin-bottom: 1.5rem; }
  `]
})
export class NotFoundPageComponent {}

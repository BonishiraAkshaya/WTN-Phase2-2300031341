import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'agri-forbidden-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="sys-page">
      <div class="surface-panel sys-card">
        <span class="mono code">HTTP 403</span>
        <h1>Access restricted</h1>
        <p>Your current account role does not have permission to view this page.</p>
        <div class="sys-actions">
          <a [routerLink]="auth.getHomeRouteForRole(auth.role())" class="btn-link-olive">Return to My Workspace</a>
          <a routerLink="/" class="btn-link-outline">Public Home</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sys-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem; background: var(--agri-ivory); }
    .sys-card { padding: 2.5rem; max-width: 480px; width: 100%; }
    .code { font-size: 0.78rem; color: var(--agri-terracotta); font-weight: 600; }
    h1 { font-size: 2rem; margin: 0.5rem 0 0.75rem; }
    p { color: var(--agri-muted); margin-bottom: 1.5rem; }
    .sys-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  `]
})
export class ForbiddenPageComponent {
  readonly auth = inject(AuthService);
}

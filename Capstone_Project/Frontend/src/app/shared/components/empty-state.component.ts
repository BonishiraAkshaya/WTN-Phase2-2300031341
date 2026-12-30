import { Component, Input } from '@angular/core';

@Component({
  selector: 'agri-empty-state',
  standalone: true,
  template: `
    <div class="empty-box">
      <span class="material-symbols-outlined empty-icon" aria-hidden="true">{{ icon }}</span>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty-box {
      padding: 2.5rem 1.5rem;
      text-align: center;
      background: var(--agri-surface);
      border: 1px dashed var(--agri-border-strong);
      border-radius: var(--radius-md);
    }
    .empty-icon {
      font-size: 32px;
      color: var(--agri-muted);
      margin-bottom: 0.6rem;
    }
    h3 {
      font-size: 1.2rem;
      margin-bottom: 0.4rem;
    }
    p {
      max-width: 440px;
      margin: 0 auto 1rem;
      font-size: 0.92rem;
      color: var(--agri-muted);
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inventory_2';
  @Input({ required: true }) title = '';
  @Input() description = '';
}

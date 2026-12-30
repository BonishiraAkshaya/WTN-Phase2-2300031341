import { Component, Input } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'agri-loading-state',
  standalone: true,
  imports: [MatProgressBarModule],
  template: `
    <div class="loading-box" role="status" aria-live="polite">
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      <p class="loading-label">{{ message }}</p>
    </div>
  `,
  styles: [`
    .loading-box {
      padding: 1.5rem;
      background: var(--agri-surface);
      border: 1px solid var(--agri-border);
      border-radius: var(--radius-md);
    }
    .loading-label {
      margin-top: 0.75rem;
      font-size: 0.9rem;
      color: var(--agri-muted);
    }
  `]
})
export class LoadingStateComponent {
  @Input() message = 'Loading data…';
}

import { Component, Input } from '@angular/core';
import { formatStatusLabel } from '../../core/utils/format-label.util';

@Component({
  selector: 'agri-status-badge',
  standalone: true,
  template: `<span class="badge" [attr.data-tone]="tone">{{ displayLabel }}</span>`,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.22rem 0.6rem;
      border-radius: 3px;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .badge[data-tone='verified'] {
      background: var(--status-verified-bg);
      color: var(--status-verified-ink);
      border-color: #c2d4ba;
    }
    .badge[data-tone='pending'] {
      background: var(--status-pending-bg);
      color: var(--status-pending-ink);
      border-color: #e2cfa1;
    }
    .badge[data-tone='rejected'] {
      background: var(--status-rejected-bg);
      color: var(--status-rejected-ink);
      border-color: #e3b9a8;
    }
    .badge[data-tone='neutral'] {
      background: var(--status-neutral-bg);
      color: var(--status-neutral-ink);
      border-color: var(--agri-border);
    }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status = '';
  @Input() label?: string;

  get displayLabel(): string {
    return this.label ? formatStatusLabel(this.label) : formatStatusLabel(this.status);
  }

  get tone(): 'verified' | 'pending' | 'rejected' | 'neutral' {
    switch (this.status.toUpperCase()) {
      case 'VERIFIED':
      case 'ACTIVE':
      case 'ENABLED':
        return 'verified';
      case 'PENDING':
        return 'pending';
      case 'REJECTED':
      case 'SUSPENDED':
      case 'DISABLED':
        return 'rejected';
      default:
        return 'neutral';
    }
  }
}

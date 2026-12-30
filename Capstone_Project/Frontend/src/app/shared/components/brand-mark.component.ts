import { Component, Input } from '@angular/core';

@Component({
  selector: 'agri-brand-mark',
  standalone: true,
  template: `
    <span class="brand" [class.light]="inverted">
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect width="28" height="28" rx="5" [attr.fill]="inverted ? '#D5A449' : '#34452C'"/>
        <path d="M14 22V11" [attr.stroke]="inverted ? '#252A24' : '#F7F5EE'" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M14 15C10 15 7.5 12.2 7.5 8.5C11.2 8.5 14 11 14 15Z" [attr.fill]="inverted ? '#252A24' : '#D5A449'"/>
        <path d="M14 13C17.8 13 20.5 10.4 20.5 6.8C16.8 6.8 14 9.3 14 13Z" [attr.fill]="inverted ? '#252A24' : '#F7F5EE'"/>
      </svg>
      <span class="brand-text">
        <span class="brand-name">AgriConnect</span>
      </span>
    </span>
  `,
  styles: [`
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--agri-charcoal);
      text-decoration: none;
    }
    .brand.light {
      color: #f7f5ee;
    }
    .brand-text {
      display: inline-flex;
      align-items: baseline;
      gap: 0.3rem;
    }
    .brand-name {
      font-family: var(--font-display);
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .brand-tag {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      padding: 0.1rem 0.3rem;
      border-radius: 3px;
      background: var(--agri-gold-soft);
      color: var(--agri-charcoal);
    }
    .brand.light .brand-tag {
      background: rgba(213, 164, 73, 0.25);
      color: #f7ecd6;
    }
  `]
})
export class BrandMarkComponent {
  @Input() inverted = false;
}

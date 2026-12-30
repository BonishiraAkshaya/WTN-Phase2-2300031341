import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserApiService } from '../../core/services/user-api.service';
import { CatalogApiService } from '../../core/services/catalog-api.service';
import { CustomerProfile } from '../../core/models/api.models';
import { Category } from '../../core/models/catalog.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';

const INDIAN_MOBILE_PATTERN = /^(\+91[\s-]?)?[6-9]\d{9}$/;

@Component({
  selector: 'agri-customer-profile-page',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Customer Account</span>
        <h1>Profile &amp; Preferences</h1>
        <p class="sub">View your personal details and manage your preferred produce categories.</p>
      </div>
      <div class="head-actions">
        <a routerLink="/shop/addresses" class="btn-link-outline">Manage Delivery Addresses</a>
      </div>
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading your customer profile…"></agri-loading-state>
    } @else if (loadError()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <div>
          <strong>Unable to load profile.</strong> {{ loadError() }}
          <button type="button" class="retry-link" (click)="load()">Retry</button>
        </div>
      </div>
    } @else {
      <div class="profile-grid">
        <section class="surface-panel form-panel">
          <div class="section-head-left">
            @if (!editing()) {
              <button mat-flat-button color="primary" type="button" (click)="startEdit()">
                Edit Profile
              </button>
            }
            <h2>Personal Details</h2>
          </div>

          @if (saveSuccess()) {
            <div class="alert-banner success" role="status">
              <span class="material-symbols-outlined">check_circle</span>
              <span>{{ saveSuccess() }}</span>
            </div>
          }

          @if (saveError()) {
            <div class="alert-banner error" role="alert">
              <span class="material-symbols-outlined">error</span>
              <span>{{ saveError() }}</span>
            </div>
          }

          @if (!editing()) {
            <dl class="readonly-details">
              <div>
                <dt>Full Name</dt>
                <dd>{{ profile()?.fullName || '—' }}</dd>
              </div>
              <div>
                <dt>Email Address</dt>
                <dd>{{ profile()?.email || '—' }}</dd>
              </div>
              <div>
                <dt>Mobile Number</dt>
                <dd>{{ profile()?.phone || 'Not provided' }}</dd>
              </div>
              <div>
                <dt>Preferred Produce Categories</dt>
                <dd>{{ profile()?.preferredCategories || 'None selected' }}</dd>
              </div>
            </dl>
          } @else {
            <form [formGroup]="form" (ngSubmit)="save()" novalidate class="profile-form">
              <mat-form-field appearance="outline">
                <mat-label>Full Name</mat-label>
                <input matInput formControlName="fullName" />
                @if (form.controls.fullName.touched && form.controls.fullName.hasError('required')) {
                  <mat-error>Full name is required.</mat-error>
                } @else if (form.controls.fullName.touched && form.controls.fullName.hasError('minlength')) {
                  <mat-error>Enter at least 2 characters.</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Email Address</mat-label>
                <input matInput [value]="profile()?.email || ''" disabled />
                <mat-hint>Managed by account authentication</mat-hint>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Mobile Number (India)</mat-label>
                <input matInput formControlName="phone" placeholder="e.g., 9876543210 or +91 9876543210" />
                @if (form.controls.phone.touched && form.controls.phone.hasError('pattern')) {
                  <mat-error>Enter a valid 10-digit Indian mobile number starting with 6–9.</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Preferred Produce Categories</mat-label>
                <mat-select formControlName="selectedCategories" multiple>
                  @for (cat of categories(); track cat.id) {
                    <mat-option [value]="cat.name">{{ cat.name }}</mat-option>
                  }
                </mat-select>
                <mat-hint>Select your preferred produce categories</mat-hint>
              </mat-form-field>

              <div class="form-actions">
                <button type="button" class="btn-link-outline" [disabled]="saving()" (click)="cancelEdit()">
                  Cancel
                </button>
                <button mat-flat-button color="primary" type="submit" [disabled]="saving()">
                  {{ saving() ? 'Saving…' : 'Save Changes' }}
                </button>
              </div>
            </form>
          }
        </section>

        <aside class="surface-panel summary-panel">
          <span class="eyebrow">Account Summary</span>
          <h3>{{ profile()?.fullName }}</h3>
          <dl class="meta-list">
            <div>
              <dt>User ID</dt>
              <dd class="mono">#{{ profile()?.userId }}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{{ profile()?.email }}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{{ profile()?.updatedAt | date:'mediumDate' }}</dd>
            </div>
          </dl>

          <div class="upcoming-box">
            <span class="eyebrow">Quick Links</span>
            <ul>
              <li><a routerLink="/shop/browse">Marketplace</a></li>
              <li><a routerLink="/shop/cart">Cart</a></li>
              <li><a routerLink="/shop/orders">Orders</a></li>
              <li><a routerLink="/shop/addresses">Addresses</a></li>
              <li><a routerLink="/shop/notifications">Notifications</a></li>
            </ul>
          </div>
        </aside>
      </div>
    }
  `,
  styles: [`
    .page-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    h1 { font-size: 2rem; margin: 0.3rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.94rem; }
    .profile-grid {
      display: grid;
      grid-template-columns: 1.4fr 0.9fr;
      gap: 1.5rem;
      align-items: start;
    }
    .form-panel, .summary-panel { padding: 1.75rem; }
    .section-head-left { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.15rem; flex-wrap: wrap; }
    .section-head-left h2 { font-size: 1.25rem; margin: 0; }
    .readonly-details { display: grid; gap: 0.9rem; margin: 0; }
    .readonly-details div { display: flex; flex-direction: column; gap: 0.2rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--agri-border); }
    .readonly-details dt { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--agri-muted); }
    .readonly-details dd { margin: 0; font-size: 0.98rem; font-weight: 600; color: var(--agri-charcoal); }
    .profile-form { display: grid; gap: 0.5rem; }
    .form-actions { margin-top: 0.5rem; display: flex; justify-content: flex-end; gap: 0.75rem; }
    .summary-panel h3 { font-size: 1.35rem; margin: 0.4rem 0 1rem; }
    .meta-list {
      display: grid;
      gap: 0.75rem;
      margin: 0 0 1.5rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--agri-border);
    }
    .meta-list div {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      font-size: 0.88rem;
    }
    dt { color: var(--agri-muted); }
    dd { margin: 0; color: var(--agri-charcoal); font-weight: 500; word-break: break-all; }
    .upcoming-box ul {
      list-style: none;
      padding: 0;
      margin: 0.75rem 0 0;
      display: grid;
      gap: 0.55rem;
      font-size: 0.88rem;
    }
    .upcoming-box li {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .upcoming-box li span {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--agri-muted);
    }
    .retry-link {
      background: none;
      border: none;
      color: var(--agri-olive);
      font-weight: 700;
      text-decoration: underline;
      cursor: pointer;
      margin-left: 0.5rem;
    }
    @media (max-width: 900px) {
      .profile-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CustomerProfilePageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userApi = inject(UserApiService);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editing = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly saveSuccess = signal<string | null>(null);
  readonly profile = signal<CustomerProfile | null>(null);
  readonly categories = signal<Category[]>([]);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    phone: ['', [Validators.pattern(INDIAN_MOBILE_PATTERN), Validators.maxLength(20)]],
    selectedCategories: [[] as string[]]
  });

  ngOnInit(): void {
    this.catalogApi.listCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => {}
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.userApi.getMyProfile().subscribe({
      next: (p) => {
        this.profile.set(p);
        this.syncFormFromProfile(p);
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  startEdit(): void {
    this.saveError.set(null);
    this.saveSuccess.set(null);
    const p = this.profile();
    if (p) this.syncFormFromProfile(p);
    this.editing.set(true);
  }

  cancelEdit(): void {
    const p = this.profile();
    if (p) this.syncFormFromProfile(p);
    this.saveError.set(null);
    this.editing.set(false);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    this.saveSuccess.set(null);
    const raw = this.form.getRawValue();
    const payload = {
      fullName: raw.fullName.trim(),
      phone: raw.phone.trim(),
      preferredCategories: raw.selectedCategories.join(', ')
    };
    this.userApi.updateMyProfile(payload).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.syncFormFromProfile(updated);
        this.saving.set(false);
        this.editing.set(false);
        this.saveSuccess.set('Profile updated successfully.');
        this.snackBar.open('Customer profile updated.', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.saving.set(false);
        this.saveError.set(extractErrorMessage(err, 'Failed to update profile.'));
      }
    });
  }

  private syncFormFromProfile(p: CustomerProfile): void {
    const selected = (p.preferredCategories ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    this.form.patchValue({
      fullName: p.fullName ?? '',
      phone: p.phone ?? '',
      selectedCategories: selected
    });
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserApiService } from '../../core/services/user-api.service';
import { Address } from '../../core/models/api.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'agri-customer-addresses-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Customer Delivery</span>
        <h1>Saved Addresses</h1>
        <p class="sub">Manage delivery locations used during order checkout.</p>
      </div>
      <button mat-flat-button color="primary" type="button" (click)="openNewForm()">
        <span class="material-symbols-outlined">add</span> Add Address
      </button>
    </div>

    @if (showForm()) {
      <section class="surface-panel form-panel">
        <div class="panel-head">
          <h2>{{ editingId() ? 'Edit Delivery Address' : 'New Delivery Address' }}</h2>
          <button type="button" class="btn-link-outline btn-xs" (click)="closeForm()">Cancel</button>
        </div>

        @if (formError()) {
          <div class="alert-banner error" role="alert">
            <span class="material-symbols-outlined">error</span>
            <span>{{ formError() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="save()" novalidate class="addr-form">
          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>Address Label</mat-label>
              <input matInput formControlName="label" placeholder="Home, Farm Gate, Store" />
              @if (form.controls.label.touched && form.controls.label.hasError('required')) {
                <mat-error>Label is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Recipient Name</mat-label>
              <input matInput formControlName="recipientName" />
              @if (form.controls.recipientName.touched && form.controls.recipientName.hasError('required')) {
                <mat-error>Recipient name is required.</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" />
              @if (form.controls.phone.touched && form.controls.phone.hasError('required')) {
                <mat-error>Phone is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Postal Code</mat-label>
              <input matInput formControlName="postalCode" />
              @if (form.controls.postalCode.touched && form.controls.postalCode.hasError('required')) {
                <mat-error>Postal code is required.</mat-error>
              }
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Address Line 1</mat-label>
            <input matInput formControlName="line1" />
            @if (form.controls.line1.touched && form.controls.line1.hasError('required')) {
              <mat-error>Address line 1 is required.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Address Line 2 (Optional)</mat-label>
            <input matInput formControlName="line2" />
          </mat-form-field>

          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>City</mat-label>
              <input matInput formControlName="city" />
              @if (form.controls.city.touched && form.controls.city.hasError('required')) {
                <mat-error>City is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>State</mat-label>
              <input matInput formControlName="state" />
              @if (form.controls.state.touched && form.controls.state.hasError('required')) {
                <mat-error>State is required.</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="form-foot">
            <mat-checkbox formControlName="isDefault">Set as default delivery address</mat-checkbox>
            <button mat-flat-button color="primary" type="submit" [disabled]="saving()">
              {{ saving() ? 'Saving…' : (editingId() ? 'Update Address' : 'Save Address') }}
            </button>
          </div>
        </form>
      </section>
    }

    @if (loading()) {
      <agri-loading-state message="Loading saved delivery addresses…"></agri-loading-state>
    } @else if (loadError()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ loadError() }}</span>
      </div>
    } @else if (addresses().length === 0) {
      <agri-empty-state
        icon="location_on"
        title="No delivery addresses saved"
        description="Add a delivery address so you are ready for checkout when ordering produce."
      >
        <button mat-flat-button color="primary" type="button" (click)="openNewForm()">Add First Address</button>
      </agri-empty-state>
    } @else {
      <div class="addr-grid">
        @for (addr of addresses(); track addr.id) {
          <article class="surface-panel addr-card" [class.default]="addr.isDefault">
            <div class="addr-top">
              <span class="addr-label">{{ addr.label }}</span>
              @if (addr.isDefault) {
                <span class="default-tag mono">DEFAULT</span>
              }
            </div>
            <h3>{{ addr.recipientName }}</h3>
            <p class="addr-lines">
              {{ addr.line1 }}@if (addr.line2) {, {{ addr.line2 }}}<br />
              {{ addr.city }}, {{ addr.state }} — <span class="mono">{{ addr.postalCode }}</span>
            </p>
            <p class="addr-phone mono">Tel: {{ addr.phone }}</p>
            <div class="addr-actions">
              <button type="button" class="btn-link-outline btn-xs" (click)="editAddress(addr)">Edit</button>
              <button
                type="button"
                class="btn-danger-solid btn-xs"
                [disabled]="deletingId() === addr.id"
                (click)="deleteAddress(addr.id)"
              >
                {{ deletingId() === addr.id ? 'Removing…' : 'Delete' }}
              </button>
            </div>
          </article>
        }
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
      margin-bottom: 1.5rem;
    }
    h1 { font-size: 2rem; margin: 0.3rem 0; }
    .sub { color: var(--agri-muted); font-size: 0.94rem; }
    .form-panel { padding: 1.5rem; margin-bottom: 1.5rem; }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .panel-head h2 { font-size: 1.2rem; }
    .addr-form { display: grid; gap: 0.35rem; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
    .form-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-top: 0.5rem;
    }
    .addr-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    .addr-card { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.45rem; }
    .addr-card.default { border-color: var(--agri-olive); }
    .addr-top { display: flex; justify-content: space-between; align-items: center; }
    .addr-label { font-weight: 700; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--agri-olive); }
    .default-tag {
      font-size: 0.68rem;
      padding: 0.14rem 0.45rem;
      border-radius: 3px;
      background: var(--agri-olive-soft);
      color: var(--agri-olive-dark);
      font-weight: 600;
    }
    .addr-card h3 { font-size: 1.1rem; }
    .addr-lines { font-size: 0.9rem; color: var(--agri-muted); }
    .addr-phone { font-size: 0.84rem; color: var(--agri-charcoal); margin-top: 0.2rem; }
    .addr-actions { display: flex; gap: 0.5rem; margin-top: 0.6rem; }
    .btn-xs { padding: 0.35rem 0.7rem; font-size: 0.8rem; }
    @media (max-width: 720px) {
      .two-col, .addr-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CustomerAddressesPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userApi = inject(UserApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly loadError = signal<string | null>(null);
  readonly formError = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly addresses = signal<Address[]>([]);

  readonly form = this.fb.nonNullable.group({
    label: ['Home', [Validators.required, Validators.maxLength(40)]],
    recipientName: ['', [Validators.required, Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.maxLength(25)]],
    line1: ['', [Validators.required, Validators.maxLength(200)]],
    line2: ['', [Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    state: ['', [Validators.required, Validators.maxLength(80)]],
    postalCode: ['', [Validators.required, Validators.maxLength(15)]],
    isDefault: [true]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.userApi.listAddresses().subscribe({
      next: (list) => {
        this.addresses.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  openNewForm(): void {
    this.editingId.set(null);
    this.formError.set(null);
    this.form.reset({
      label: 'Home',
      recipientName: '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      isDefault: this.addresses().length === 0
    });
    this.showForm.set(true);
  }

  editAddress(addr: Address): void {
    this.editingId.set(addr.id);
    this.formError.set(null);
    this.form.patchValue({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 ?? '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault
    });
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set(null);
    const payload = this.form.getRawValue();
    const editId = this.editingId();

    const obs = editId
      ? this.userApi.updateAddress(editId, payload)
      : this.userApi.createAddress(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.editingId.set(null);
        this.snackBar.open(editId ? 'Address updated.' : 'Address added.', 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(extractErrorMessage(err));
      }
    });
  }

  deleteAddress(id: number): void {
    this.deletingId.set(id);
    this.userApi.deleteAddress(id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.snackBar.open('Address removed.', 'Close', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.deletingId.set(null);
        this.snackBar.open(extractErrorMessage(err), 'Close', { duration: 4000 });
      }
    });
  }
}

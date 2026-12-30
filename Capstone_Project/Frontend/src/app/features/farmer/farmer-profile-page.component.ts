import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FarmerApiService } from '../../core/services/farmer-api.service';
import { FarmerProfile } from '../../core/models/api.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'agri-farmer-profile-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    LoadingStateComponent,
    StatusBadgeComponent
  ],
  template: `
    <div class="page-head">
      <div>
        <span class="eyebrow">Farmer Identity</span>
        <h1>Farm Profile &amp; Details</h1>
        <p class="sub">Details shown to buyers and reviewed by platform administrators.</p>
      </div>
      @if (farmer()) {
        <agri-status-badge [status]="farmer()!.verificationStatus"></agri-status-badge>
      }
    </div>

    @if (loading()) {
      <agri-loading-state message="Loading farm profile…"></agri-loading-state>
    } @else if (loadError()) {
      <div class="alert-banner error" role="alert">
        <span class="material-symbols-outlined">error</span>
        <span>{{ loadError() }}</span>
      </div>
    } @else {
      <section class="surface-panel form-panel">
        @if (saveError()) {
          <div class="alert-banner error" role="alert">
            <span class="material-symbols-outlined">error</span>
            <span>{{ saveError() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="save()" novalidate class="farm-form">
          <div class="two-col">
            <mat-form-field appearance="outline">
              <mat-label>Farm Name</mat-label>
              <input matInput formControlName="farmName" />
              @if (form.controls.farmName.touched && form.controls.farmName.hasError('required')) {
                <mat-error>Farm name is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Owner Name</mat-label>
              <input matInput formControlName="ownerName" />
              @if (form.controls.ownerName.touched && form.controls.ownerName.hasError('required')) {
                <mat-error>Owner name is required.</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="three-col">
            <mat-form-field appearance="outline">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>District</mat-label>
              <input matInput formControlName="district" placeholder="e.g., Guntur" />
              @if (form.controls.district.touched && form.controls.district.hasError('required')) {
                <mat-error>District is required.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>State</mat-label>
              <input matInput formControlName="state" placeholder="e.g., Andhra Pradesh" />
              @if (form.controls.state.touched && form.controls.state.hasError('required')) {
                <mat-error>State is required.</mat-error>
              }
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Farm Address / Landmark</mat-label>
            <input matInput formControlName="address" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>About Your Farm &amp; Crops</mat-label>
            <textarea matInput rows="4" formControlName="bio" placeholder="Describe crops grown, harvest practices, and farm background."></textarea>
          </mat-form-field>

          <div class="form-foot">
            <span class="mono id-note">Farmer ID #{{ farmer()?.id }} · User ID #{{ farmer()?.userId }}</span>
            <button mat-flat-button color="primary" type="submit" [disabled]="saving()">
              {{ saving() ? 'Saving…' : 'Save Farm Profile' }}
            </button>
          </div>
        </form>
      </section>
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
    .form-panel { padding: 1.75rem; }
    .farm-form { display: grid; gap: 0.45rem; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
    .three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.85rem; }
    .form-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-top: 0.5rem;
    }
    .id-note { font-size: 0.78rem; color: var(--agri-muted); }
    @media (max-width: 780px) {
      .two-col, .three-col { grid-template-columns: 1fr; }
    }
  `]
})
export class FarmerProfilePageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly farmerApi = inject(FarmerApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly farmer = signal<FarmerProfile | null>(null);

  readonly form = this.fb.nonNullable.group({
    farmName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    ownerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    phone: ['', [Validators.maxLength(25)]],
    district: ['', [Validators.required, Validators.maxLength(100)]],
    state: ['', [Validators.required, Validators.maxLength(80)]],
    address: ['', [Validators.maxLength(255)]],
    bio: ['', [Validators.maxLength(1000)]]
  });

  ngOnInit(): void {
    this.farmerApi.getMyProfile().subscribe({
      next: (fp) => {
        this.farmer.set(fp);
        this.form.patchValue({
          farmName: fp.farmName ?? '',
          ownerName: fp.ownerName ?? '',
          phone: fp.phone ?? '',
          district: fp.district ?? '',
          state: fp.state ?? '',
          address: fp.address ?? '',
          bio: fp.bio ?? ''
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    this.farmerApi.updateMyProfile(this.form.getRawValue()).subscribe({
      next: (updated) => {
        this.farmer.set(updated);
        this.saving.set(false);
        this.snackBar.open('Farm profile saved.', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.saving.set(false);
        this.saveError.set(extractErrorMessage(err, 'Failed to update farm profile.'));
      }
    });
  }
}

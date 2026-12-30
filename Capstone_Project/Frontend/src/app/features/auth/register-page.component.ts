import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { BrandMarkComponent } from '../../shared/components/brand-mark.component';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pw && confirm && pw !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'agri-register-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    BrandMarkComponent
  ],
  template: `
    <div class="auth-split">
      <aside class="auth-visual">
        <img
          src="/images/login-harvest.webp"
          alt="Farmer hands holding freshly harvested golden millet stalks"
        />
        <div class="visual-caption">
          <span class="caption-eyebrow">Join the Marketplace</span>
          <p>Trade directly with transparent profiles and role-protected accounts.</p>
        </div>
      </aside>

      <main class="auth-panel">
        <div class="auth-card">
          <a routerLink="/" class="back-home-link">&larr; Back to Home</a>
          <a routerLink="/" class="auth-brand" aria-label="AgriConnect home"><agri-brand-mark></agri-brand-mark></a>
          <span class="eyebrow">Create Account</span>
          <h1>Register on AgriConnect</h1>
          <p class="auth-sub">Select your role. Administrator accounts cannot be self-registered.</p>

          <div class="role-switch" role="radiogroup" aria-label="Account role">
            <button
              type="button"
              class="role-opt"
              [class.selected]="selectedRole() === 'CUSTOMER'"
              (click)="selectRole('CUSTOMER')"
              [attr.aria-checked]="selectedRole() === 'CUSTOMER'"
              role="radio"
            >
              <span class="material-symbols-outlined">shopping_bag</span>
              <strong>Customer</strong>
              <small>Buy direct from farms</small>
            </button>
            <button
              type="button"
              class="role-opt"
              [class.selected]="selectedRole() === 'FARMER'"
              (click)="selectRole('FARMER')"
              [attr.aria-checked]="selectedRole() === 'FARMER'"
              role="radio"
            >
              <span class="material-symbols-outlined">agriculture</span>
              <strong>Farmer</strong>
              <small>List harvests &amp; track sales</small>
            </button>
          </div>

          @if (errorMessage()) {
            <div class="alert-banner error" role="alert">
              <span class="material-symbols-outlined">error</span>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Full name</mat-label>
              <input matInput formControlName="fullName" placeholder="e.g., Priya Nair" />
              @if (form.controls.fullName.touched && form.controls.fullName.hasError('required')) {
                <mat-error>Full name is required.</mat-error>
              } @else if (form.controls.fullName.touched && form.controls.fullName.hasError('minlength')) {
                <mat-error>Enter at least 2 characters.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Email address</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="email" />
              @if (form.controls.email.touched && form.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (form.controls.email.touched && form.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Password (min 8 characters)</mat-label>
              <input matInput [type]="hidePassword() ? 'password' : 'text'" formControlName="password" autocomplete="new-password" />
              <button mat-icon-button matSuffix type="button" (click)="hidePassword.set(!hidePassword())" aria-label="Toggle password visibility">
                <span class="material-symbols-outlined">{{ hidePassword() ? 'visibility' : 'visibility_off' }}</span>
              </button>
              @if (form.controls.password.touched && form.controls.password.hasError('required')) {
                <mat-error>Password is required.</mat-error>
              } @else if (form.controls.password.touched && form.controls.password.hasError('minlength')) {
                <mat-error>Use at least 8 characters.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Confirm password</mat-label>
              <input matInput [type]="hidePassword() ? 'password' : 'text'" formControlName="confirmPassword" autocomplete="new-password" />
              @if (form.controls.confirmPassword.touched && form.hasError('mismatch')) {
                <mat-error>Passwords do not match.</mat-error>
              }
            </mat-form-field>

            @if (form.controls.confirmPassword.touched && form.hasError('mismatch')) {
              <p class="inline-err">Passwords do not match.</p>
            }

            <button mat-flat-button color="primary" type="submit" class="submit-btn" [disabled]="submitting()">
              {{ submitting() ? 'Creating account…' : 'Create ' + (selectedRole() === 'FARMER' ? 'Farmer' : 'Customer') + ' Account' }}
            </button>
          </form>

          <p class="auth-switch">
            Already registered? <a routerLink="/auth/login">Sign in here</a>
          </p>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .auth-split {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 0.9fr 1.1fr;
      background: var(--agri-ivory);
    }
    .auth-visual { position: relative; background: var(--agri-olive-dark); overflow: hidden; }
    .auth-visual img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .visual-caption {
      position: absolute;
      left: 0; right: 0; bottom: 0;
      padding: 2rem;
      background: linear-gradient(transparent, rgba(37, 42, 36, 0.88));
      color: #f7f5ee;
    }
    .caption-eyebrow {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--agri-gold);
    }
    .visual-caption p {
      margin-top: 0.35rem;
      font-family: var(--font-display);
      font-size: 1.35rem;
      max-width: 380px;
      line-height: 1.3;
    }
    .auth-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .auth-card {
      width: 100%;
      max-width: 460px;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .back-home-link {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      font-family: var(--font-sans);
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--agri-olive);
      text-decoration: none;
      margin-bottom: 0.25rem;
    }
    .back-home-link:hover {
      text-decoration: underline;
    }
    .auth-brand {
      align-self: flex-start;
      display: inline-flex;
      cursor: pointer;
      margin-bottom: 0.85rem;
      text-decoration: none;
    }
    .auth-card h1 { font-size: 1.95rem; }
    .auth-sub { color: var(--agri-muted); font-size: 0.92rem; margin-bottom: 0.5rem; }
    .role-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
      margin: 0.4rem 0 0.75rem;
    }
    .role-opt {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.18rem;
      padding: 0.8rem 0.95rem;
      border: 1px solid var(--agri-border-strong);
      border-radius: var(--radius-sm);
      background: var(--agri-surface);
      color: var(--agri-charcoal);
      cursor: pointer;
      text-align: left;
      font-family: var(--font-sans);
    }
    .role-opt small { font-size: 0.78rem; color: var(--agri-muted); }
    .role-opt.selected {
      border-color: var(--agri-olive);
      background: var(--agri-olive-soft);
      box-shadow: inset 0 0 0 1px var(--agri-olive);
    }
    .auth-form { display: grid; gap: 0.3rem; }
    .inline-err { font-size: 0.8rem; color: var(--agri-terracotta); margin: -0.25rem 0 0.3rem; }
    .submit-btn { height: 46px; margin-top: 0.4rem; font-size: 0.95rem; }
    .auth-switch { margin-top: 1rem; font-size: 0.9rem; color: var(--agri-muted); text-align: center; }
    .auth-switch a { font-weight: 600; }
    @media (max-width: 860px) {
      .auth-split { grid-template-columns: 1fr; }
      .auth-visual { display: none; }
    }
  `]
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly hidePassword = signal(true);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedRole = signal<'CUSTOMER' | 'FARMER'>(
    this.route.snapshot.queryParamMap.get('role')?.toUpperCase() === 'FARMER' ? 'FARMER' : 'CUSTOMER'
  );

  readonly form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: passwordsMatchValidator }
  );

  selectRole(role: 'CUSTOMER' | 'FARMER'): void {
    this.selectedRole.set(role);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.submitting.set(true);
    const { fullName, email, password } = this.form.getRawValue();

    this.auth.register({ fullName, email, password, role: this.selectedRole() }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(extractErrorMessage(err, 'Registration failed.'));
      }
    });
  }
}

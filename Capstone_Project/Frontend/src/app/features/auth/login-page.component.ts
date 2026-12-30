import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { BrandMarkComponent } from '../../shared/components/brand-mark.component';

@Component({
  selector: 'agri-login-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    BrandMarkComponent
  ],
  template: `
    <div class="auth-split">
      <aside class="auth-visual">
        <img
          src="/images/login-harvest.webp"
          alt="Farmer hands holding freshly harvested golden millet stalks in late afternoon light"
        />
        <div class="visual-caption">
          <span class="caption-eyebrow">Direct Agricultural Trade</span>
          <p>Sign in to manage orders, farm operations, or platform verification.</p>
        </div>
      </aside>

      <main class="auth-panel">
        <div class="auth-card">
          <a routerLink="/" class="back-home-link">&larr; Back to Home</a>
          <a routerLink="/" class="auth-brand" aria-label="AgriConnect home"><agri-brand-mark></agri-brand-mark></a>
          <span class="eyebrow">Account Access</span>
          <h1>Sign in to AgriConnect</h1>
          <p class="auth-sub">Enter your registered email and password to continue.</p>

          @if (auth.sessionNotice()) {
            <div class="alert-banner info" role="status">
              <span class="material-symbols-outlined">info</span>
              <span>{{ auth.sessionNotice() }}</span>
            </div>
          }

          @if (errorMessage()) {
            <div class="alert-banner error" role="alert">
              <span class="material-symbols-outlined">error</span>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Email address</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" />
              @if (form.controls.email.touched && form.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (form.controls.email.touched && form.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Password</mat-label>
              <input
                matInput
                [type]="hidePassword() ? 'password' : 'text'"
                formControlName="password"
                autocomplete="current-password"
              />
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hidePassword.set(!hidePassword())"
                [attr.aria-label]="hidePassword() ? 'Show password' : 'Hide password'"
              >
                <span class="material-symbols-outlined">{{ hidePassword() ? 'visibility' : 'visibility_off' }}</span>
              </button>
              @if (form.controls.password.touched && form.controls.password.hasError('required')) {
                <mat-error>Password is required.</mat-error>
              }
            </mat-form-field>

            <button mat-flat-button color="primary" type="submit" class="submit-btn" [disabled]="submitting()">
              {{ submitting() ? 'Signing in…' : 'Sign In' }}
            </button>
          </form>

          <p class="auth-switch">
            New to AgriConnect?
            <a routerLink="/auth/register">Create a customer or farmer account</a>
          </p>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .auth-split {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 0.95fr 1.05fr;
      background: var(--agri-ivory);
    }
    .auth-visual {
      position: relative;
      background: var(--agri-olive-dark);
      overflow: hidden;
    }
    .auth-visual img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .visual-caption {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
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
      padding: 2.5rem 2rem;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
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
      margin-bottom: 0.35rem;
    }
    .back-home-link:hover {
      text-decoration: underline;
    }
    .auth-brand {
      align-self: flex-start;
      display: inline-flex;
      cursor: pointer;
      margin-bottom: 1.25rem;
      text-decoration: none;
    }
    .auth-card h1 {
      font-size: 2rem;
    }
    .auth-sub {
      color: var(--agri-muted);
      margin-bottom: 0.75rem;
      font-size: 0.94rem;
    }
    .auth-form {
      display: grid;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }
    .submit-btn {
      height: 46px;
      margin-top: 0.4rem;
      font-size: 0.95rem;
    }
    .auth-switch {
      margin-top: 1.15rem;
      font-size: 0.9rem;
      color: var(--agri-muted);
      text-align: center;
    }
    .auth-switch a { font-weight: 600; }
    @media (max-width: 860px) {
      .auth-split { grid-template-columns: 1fr; }
      .auth-visual { display: none; }
    }
  `]
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly hidePassword = signal(true);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.auth.clearSessionNotice();
    this.submitting.set(true);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.router.navigate([this.auth.getHomeRouteForRole(res.user.role)]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(extractErrorMessage(err, 'Invalid email or password.'));
      }
    });
  }
}

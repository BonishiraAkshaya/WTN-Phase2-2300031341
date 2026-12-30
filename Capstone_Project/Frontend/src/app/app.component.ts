import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './core/services/auth.service';
import { SessionService } from './core/services/session.service';
import { extractErrorMessage } from './core/utils/http-error.util';

@Component({
  selector: 'agri-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, MatButtonModule],
  template: `
    <router-outlet></router-outlet>

    @if (session.registerPrompt(); as prompt) {
      <div class="session-backdrop" role="dialog" aria-modal="true" aria-labelledby="reg-prompt-title">
        <div class="surface-panel session-modal">
          <span class="eyebrow">Active Session Detected</span>
          <h2 id="reg-prompt-title">Already Signed In</h2>
          <p class="modal-copy">
            You are already signed in. Continue to your existing account or sign out to register a new customer or farmer account.
          </p>

          @if (reauthStep()) {
            <form (ngSubmit)="verifyAndContinue()" class="reauth-form" novalidate>
              <label class="reauth-label">
                <span>Confirm your password for {{ auth.user()?.email }}</span>
                <input
                  type="password"
                  name="reauthPassword"
                  [(ngModel)]="reauthPassword"
                  placeholder="Enter your account password"
                  autocomplete="current-password"
                  class="reauth-input"
                  [disabled]="verifying()"
                />
              </label>

              @if (reauthError()) {
                <div class="alert-banner error" role="alert">
                  <span class="material-symbols-outlined">error</span>
                  <span>{{ reauthError() }}</span>
                </div>
              }

              <div class="modal-actions">
                <button type="button" class="btn-link-outline" [disabled]="verifying()" (click)="cancelRegisterDialog()">Cancel</button>
                <button type="button" class="btn-link-outline" [disabled]="verifying()" (click)="signOutAndRegister()">Sign Out and Register</button>
                <button mat-flat-button color="primary" type="submit" [disabled]="verifying()">
                  {{ verifying() ? 'Verifying…' : 'Verify & Continue' }}
                </button>
              </div>
            </form>
          } @else {
            <div class="modal-actions">
              <button type="button" class="btn-link-outline" (click)="cancelRegisterDialog()">Cancel</button>
              <button type="button" class="btn-link-outline" (click)="signOutAndRegister()">Sign Out and Register</button>
              <button mat-flat-button color="primary" type="button" (click)="startReauth()">Continue to Existing Account</button>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .session-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2000;
      background: rgba(37, 42, 36, 0.56);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .session-modal {
      width: 100%;
      max-width: 480px;
      padding: 1.75rem;
      display: grid;
      gap: 0.75rem;
      background: var(--agri-surface);
      box-shadow: var(--shadow-popover);
    }
    .session-modal h2 {
      font-size: 1.45rem;
      margin: 0;
    }
    .modal-copy {
      font-size: 0.94rem;
      color: var(--agri-charcoal);
      line-height: 1.55;
      margin: 0;
    }
    .reauth-form {
      display: grid;
      gap: 0.75rem;
      margin-top: 0.25rem;
    }
    .reauth-label {
      display: grid;
      gap: 0.35rem;
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--agri-muted);
    }
    .reauth-input {
      width: 100%;
      padding: 0.6rem 0.75rem;
      border: 1px solid var(--agri-border-strong);
      border-radius: var(--radius-sm);
      font-family: var(--font-sans);
      font-size: 0.94rem;
      color: var(--agri-charcoal);
      background: var(--agri-ivory);
    }
    .modal-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.65rem;
      margin-top: 0.35rem;
    }
  `]
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly session = inject(SessionService);

  readonly reauthStep = signal(false);
  readonly verifying = signal(false);
  readonly reauthError = signal<string | null>(null);
  reauthPassword = '';

  startReauth(): void {
    this.reauthPassword = '';
    this.reauthError.set(null);
    this.reauthStep.set(true);
  }

  cancelRegisterDialog(): void {
    this.reauthStep.set(false);
    this.reauthPassword = '';
    this.reauthError.set(null);
    this.session.closeRegisterPrompt();
  }

  signOutAndRegister(): void {
    this.reauthStep.set(false);
    this.reauthPassword = '';
    this.reauthError.set(null);
    this.session.signOutAndRegister();
  }

  verifyAndContinue(): void {
    const email = this.auth.user()?.email;
    const password = this.reauthPassword;
    if (!email || !password) {
      this.reauthError.set('Please enter your password to continue.');
      return;
    }
    this.verifying.set(true);
    this.reauthError.set(null);
    this.auth.login({ email, password }).subscribe({
      next: () => {
        this.verifying.set(false);
        this.reauthStep.set(false);
        this.reauthPassword = '';
        this.session.continueExistingAccount();
      },
      error: (err) => {
        this.verifying.set(false);
        this.reauthError.set(extractErrorMessage(err, 'Incorrect password. Please try again.'));
      }
    });
  }
}

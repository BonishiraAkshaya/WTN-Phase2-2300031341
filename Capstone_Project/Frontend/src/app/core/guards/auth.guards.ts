import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/api.models';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getAccessToken();

  if (token && auth.user()) {
    if (!auth.isTokenExpired(token) || auth.getRefreshToken()) {
      return true;
    }
    auth.clearLocalSession();
  }
  return router.createUrlTree(['/auth/login']);
};

export function roleGuard(allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();

    if (!user || !auth.getAccessToken()) {
      return router.createUrlTree(['/auth/login']);
    }
    if (allowedRoles.includes(user.role)) {
      return true;
    }
    return router.createUrlTree(['/forbidden']);
  };
}

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return router.createUrlTree([auth.getHomeRouteForRole(auth.role())]);
  }
  return true;
};

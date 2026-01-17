import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url }
    });
  }

  // ✅ role check
  if (auth.getRole() === 'admin') {
    return true;
  }

  // ❌ not admin → send to home (or show access-denied page later)
  return router.createUrlTree(['/home']);
};

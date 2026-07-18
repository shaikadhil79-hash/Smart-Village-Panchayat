import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router, UrlTree } from '@angular/router';
import { LanguageService } from '../services/language.service';
import { SessionService } from '../services/session.service';

function requireSession(): boolean | UrlTree {
  const session = inject(SessionService);
  const router = inject(Router);
  const language = inject(LanguageService);

  if (session.isAuthenticated()) {
    return true;
  }

  if (session.token) {
    session.clearSession();
  }

  const redirectTo = language.hasSelectedLanguage() ? '/login' : '/choose-language';
  console.log('[RouteTrace][AuthGuard] Redirecting unauthenticated route access', { redirectTo });
  return router.createUrlTree([redirectTo]);
}

export const authGuard: CanActivateFn = () => requireSession();
export const authChildGuard: CanActivateChildFn = () => requireSession();

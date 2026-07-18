import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SessionService } from './session.service';
import { UiFeedbackService } from './ui-feedback.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isHandlingUnauthorized = false;
  private readonly protectedPrefixes = ['/api/', '/complaint-api/', '/announcement-api/', '/can-api/'];
  private readonly protectedOrigins = ['http://localhost:8080', 'http://localhost:8082'];

  constructor(
    private readonly session: SessionService,
    private readonly router: Router,
    private readonly feedback: UiFeedbackService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isProtectedRequest(req.url) || this.isAuthEndpoint(req.url)) {
      return next.handle(req);
    }

    if (!this.session.isAuthenticated()) {
      this.handleUnauthorized();
      return EMPTY;
    }

    const request = req.clone({
      setHeaders: { Authorization: `Bearer ${this.session.token}` }
    });

    return next.handle(request).pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.handleUnauthorized();
          return EMPTY;
        }

        return throwError(() => error);
      })
    );
  }

  private isAuthEndpoint(url: string): boolean {
    return url.includes('/users/login') || url.includes('/users/register');
  }

  private isProtectedRequest(url: string): boolean {
    return (
      this.protectedPrefixes.some((prefix) => url.startsWith(prefix)) ||
      this.protectedOrigins.some((origin) => url.startsWith(origin))
    );
  }

  private handleUnauthorized(): void {
    if (this.isHandlingUnauthorized) {
      return;
    }

    this.isHandlingUnauthorized = true;
    this.session.clearSession();
    this.feedback.info('Session expired. Please login again.', 'Session expired');
    void this.router.navigateByUrl('/login').finally(() => {
      this.isHandlingUnauthorized = false;
    });
  }
}

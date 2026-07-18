import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  readonly loginForm;
  isSubmitting = false;
  private isNavigating = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly router: Router,
    public language: LanguageService,
    private readonly session: SessionService,
    private readonly feedback: UiFeedbackService
  ) {
    this.loginForm = this.fb.nonNullable.group({
      phoneOrEmail: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    if (!this.language.hasSelectedLanguage()) {
      setTimeout(() => {
        void this.navigateOnce(['/choose-language'], 'login ngOnInit: no language selected');
      }, 0);
      return;
    }

    if (this.auth.isAuthenticated()) {
      setTimeout(() => {
        void this.navigateOnce(['/dashboard'], 'login ngOnInit: authenticated session');
      }, 0);
    }
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.feedback.warning('Enter both your registered mobile/email and password.', 'Incomplete login');
      return;
    }

    const value = this.loginForm.getRawValue();
    this.isSubmitting = true;
    this.auth
      .login({
        phoneOrEmail: value.phoneOrEmail,
        password: value.password
      })
      .subscribe({
        next: async (res: any) => {
          this.isSubmitting = false;
          if (!res?.token || res.userId == null) {
            this.feedback.error(this.language.text('auth.login.missingUser'), 'Login unavailable');
            return;
          }

          localStorage.setItem('token', res.token);
          localStorage.setItem('userId', String(res.userId));
          localStorage.setItem('role', res.role ?? 'CITIZEN');
          if (res.wardId !== undefined && res.wardId !== null) {
            localStorage.setItem('wardId', String(res.wardId));
          }
          this.session.markExplicitLogin();
          await this.navigateOnce(['/dashboard'], 'login submit success');
        },
        error: () => {
          this.isSubmitting = false;
          this.feedback.error(this.language.text('auth.login.failed'), 'Login failed');
        }
      });
  }

  private async navigateOnce(commands: string[], source: string): Promise<void> {
    const targetUrl = this.router.serializeUrl(this.router.createUrlTree(commands));

    if (this.isNavigating) {
      console.log('[RouteTrace][Login] Navigation skipped: in progress', {
        source,
        from: this.router.url,
        to: targetUrl
      });
      return;
    }

    if (this.router.url === targetUrl) {
      console.log('[RouteTrace][Login] Navigation skipped: already at target', {
        source,
        targetUrl
      });
      return;
    }

    this.isNavigating = true;
    console.log('[RouteTrace][Login] Navigating', {
      source,
      from: this.router.url,
      to: targetUrl
    });

    try {
      await this.router.navigate(commands);
    } finally {
      this.isNavigating = false;
    }
  }
}

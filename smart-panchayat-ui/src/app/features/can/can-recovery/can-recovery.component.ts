import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { timeout } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { SessionService } from '../../../core/services/session.service';
import { LanguageService } from '../../../core/services/language.service';
import { CanProfile } from '../../../core/models/can.models';
import { CanService } from '../../../core/services/can.service';

const RECOVERY_TEXT = {
  title: { en: 'Get CAN Number', ta: 'Get CAN Number', hi: 'Get CAN Number' },
  subtitle: {
    en: 'Fetch your CAN number directly from the CAN service.',
    ta: 'Fetch your CAN number directly from the CAN service.',
    hi: 'Fetch your CAN number directly from the CAN service.'
  },
  cardTitle: { en: 'CAN Lookup', ta: 'CAN Lookup', hi: 'CAN Lookup' },
  cardCopy: {
    en: 'Use the button below to load your CAN profile.',
    ta: 'Use the button below to load your CAN profile.',
    hi: 'Use the button below to load your CAN profile.'
  },
  submit: { en: 'Get My CAN Number', ta: 'Get My CAN Number', hi: 'Get My CAN Number' },
  reload: { en: 'Reset', ta: 'Reset', hi: 'Reset' },
  ready: { en: 'Click the button to fetch your CAN number.', ta: 'Click the button to fetch your CAN number.', hi: 'Click the button to fetch your CAN number.' },
  loading: { en: 'Loading your CAN number...', ta: 'Loading your CAN number...', hi: 'Loading your CAN number...' },
  success: { en: 'CAN number loaded successfully.', ta: 'CAN number loaded successfully.', hi: 'CAN number loaded successfully.' },
  notRegistered: { en: 'No CAN profile found for your account.', ta: 'No CAN profile found for your account.', hi: 'No CAN profile found for your account.' },
  timedOut: { en: 'The CAN service took too long to respond. Check the CAN backend and database connection.', ta: 'The CAN service took too long to respond. Check the CAN backend and database connection.', hi: 'The CAN service took too long to respond. Check the CAN backend and database connection.' },
  applicant: { en: 'Applicant', ta: 'Applicant', hi: 'Applicant' },
  mobile: { en: 'Mobile', ta: 'Mobile', hi: 'Mobile' },
  canNumber: { en: 'CAN Number', ta: 'CAN Number', hi: 'CAN Number' }
} as const;

@Component({
  selector: 'app-can-recovery',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './can-recovery.component.html',
  styleUrl: './can-recovery.component.css'
})
export class CanRecoveryComponent {
  loading = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  profile: CanProfile | null = null;

  constructor(
    private readonly canService: CanService,
    private readonly session: SessionService,
    public readonly language: LanguageService
  ) {
    this.message = this.t('ready');
  }

  t(key: keyof typeof RECOVERY_TEXT) {
    return RECOVERY_TEXT[key][this.language.currentLanguage] ?? RECOVERY_TEXT[key].en;
  }

  reset() {
    this.loadCan();
  }

  loadCan() {
    if (!this.session.token) {
      this.profile = null;
      this.messageTone = 'info';
      this.message = this.t('ready');
      return;
    }

    this.loading = true;
    this.profile = null;
    this.messageTone = 'info';
    this.message = this.t('loading');

    this.canService.getMyProfile().pipe(timeout(10000)).subscribe({
      next: (profile) => {
        this.loading = false;
        this.profile = profile;
        this.messageTone = 'success';
        this.message = this.t('success');
      },
      error: (error: unknown) => {
        this.loading = false;
        this.profile = null;
        this.messageTone = 'error';
        this.message = this.resolveErrorMessage(error);
      }
    });
  }

  private resolveErrorMessage(error: unknown) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'TimeoutError') {
      return this.t('timedOut');
    }
    if (!(error instanceof HttpErrorResponse)) {
      return 'Unable to load CAN number.';
    }
    if (error.status === 404) {
      return this.t('notRegistered');
    }
    if (error.status === 0) {
      return 'CAN service is not reachable right now.';
    }
    return error.error?.message || error.error?.error || error.message || 'Unable to load CAN number.';
  }
}

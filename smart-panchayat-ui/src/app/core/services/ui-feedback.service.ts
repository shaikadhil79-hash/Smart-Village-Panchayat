import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, map } from 'rxjs';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  ConfirmDialogTone
} from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import {
  RejectionReasonDialogComponent,
  RejectionReasonDialogData
} from '../../shared/ui/rejection-reason-dialog/rejection-reason-dialog.component';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
}

export interface ToastNotification {
  id: number;
  message: string;
  tone: ToastTone;
  icon: string;
  durationMs: number;
  closing: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UiFeedbackService {
  private readonly maxVisibleToasts = 3;
  private readonly duplicateWindowMs = 1500;
  private readonly exitAnimationMs = 200;
  private readonly toastsSubject = new BehaviorSubject<ToastNotification[]>([]);
  private readonly toastTimers = new Map<number, ReturnType<typeof setTimeout>>();
  private lastToast: { key: string; shownAt: number } | null = null;
  private nextToastId = 1;

  readonly toasts$ = this.toastsSubject.asObservable();

  constructor(private readonly dialog: MatDialog) {}

  success(message: string, _title?: string) {
    this.showToast(message, 'success');
  }

  error(message: string, _title?: string) {
    this.showToast(message, 'error');
  }

  warning(message: string, _title?: string) {
    this.showToast(message, 'warning');
  }

  info(message: string, _title?: string) {
    this.showToast(message, 'info');
  }

  dismiss(toastId: number) {
    const existing = this.toastsSubject.value.find((toast) => toast.id === toastId);

    if (!existing || existing.closing) {
      return;
    }

    const timer = this.toastTimers.get(toastId);
    if (timer) {
      clearTimeout(timer);
      this.toastTimers.delete(toastId);
    }

    this.toastsSubject.next(
      this.toastsSubject.value.map((toast) =>
        toast.id === toastId ? { ...toast, closing: true } : toast
      )
    );

    setTimeout(() => {
      this.toastsSubject.next(this.toastsSubject.value.filter((toast) => toast.id !== toastId));
    }, this.exitAnimationMs);
  }

  confirm(options: ConfirmOptions) {
    const data: ConfirmDialogData = {
      cancelLabel: 'Cancel',
      confirmLabel: 'Confirm',
      tone: 'default',
      ...options
    };

    return this.dialog
      .open(ConfirmDialogComponent, {
        data,
        autoFocus: false,
        restoreFocus: true,
        disableClose: false,
        panelClass: 'app-confirm-dialog-panel'
      })
      .afterClosed()
      .pipe(map((value) => !!value));
  }

  promptRejectionReason(title = 'Reject Application', message = 'Provide a rejection reason') {
    const data: RejectionReasonDialogData = {
      title,
      message,
      confirmLabel: 'Reject',
      cancelLabel: 'Cancel'
    };

    return this.dialog
      .open(RejectionReasonDialogComponent, {
        data,
        autoFocus: true,
        restoreFocus: true,
        disableClose: true,
        panelClass: 'app-confirm-dialog-panel'
      })
      .afterClosed()
      .pipe(map((value) => (typeof value === 'string' ? value.trim() : '')));
  }

  private showToast(message: string, tone: ToastTone) {
    const normalizedMessage = message?.trim() || this.getFallbackMessage(tone);
    const key = `${tone}:${normalizedMessage}`;
    const now = Date.now();

    if (this.lastToast?.key === key && now - this.lastToast.shownAt < this.duplicateWindowMs) {
      return;
    }

    this.lastToast = { key, shownAt: now };

    const toast: ToastNotification = {
      id: this.nextToastId++,
      message: normalizedMessage,
      tone,
      icon: this.resolveToastIcon(tone),
      durationMs: tone === 'error' ? 5000 : 3000,
      closing: false
    };

    const visibleToasts = [...this.toastsSubject.value, toast].slice(-this.maxVisibleToasts);
    this.clearTimersForRemovedToasts(visibleToasts);
    this.toastsSubject.next(visibleToasts);

    this.toastTimers.set(
      toast.id,
      setTimeout(() => this.dismiss(toast.id), toast.durationMs)
    );
  }

  private resolveToastIcon(tone: ToastTone) {
    switch (tone) {
      case 'success':
        return '✔';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠';
      default:
        return 'ℹ';
    }
  }

  private getFallbackMessage(tone: ToastTone) {
    switch (tone) {
      case 'success':
        return 'Action completed';
      case 'error':
        return 'Something went wrong. Try again';
      case 'warning':
        return 'Please fill all required fields';
      default:
        return 'Action noted';
    }
  }

  private clearTimersForRemovedToasts(visibleToasts: ToastNotification[]) {
    const visibleIds = new Set(visibleToasts.map((toast) => toast.id));

    for (const [toastId, timer] of this.toastTimers.entries()) {
      if (!visibleIds.has(toastId)) {
        clearTimeout(timer);
        this.toastTimers.delete(toastId);
      }
    }
  }
}

import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export interface RejectionReasonDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

@Component({
  selector: 'app-rejection-reason-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
      <textarea
        [(ngModel)]="reason"
        placeholder="Enter rejection reason"
        rows="4"
        class="reason-input"
      ></textarea>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button type="button" class="secondary-btn" (click)="cancel()">{{ data.cancelLabel || 'Cancel' }}</button>
      <button type="button" class="danger-btn" (click)="confirm()" [disabled]="!reason.trim()">
        {{ data.confirmLabel || 'Reject' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .reason-input {
      width: 100%;
      margin-top: 0.75rem;
      min-height: 96px;
      border: 1px solid #d5dce8;
      border-radius: 0.5rem;
      padding: 0.7rem 0.75rem;
      resize: vertical;
    }
  `]
})
export class RejectionReasonDialogComponent {
  reason = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public readonly data: RejectionReasonDialogData,
    private readonly dialogRef: MatDialogRef<RejectionReasonDialogComponent, string | null>
  ) {}

  confirm() {
    const value = this.reason.trim();
    if (!value) {
      return;
    }
    this.dialogRef.close(value);
  }

  cancel() {
    this.dialogRef.close(null);
  }
}

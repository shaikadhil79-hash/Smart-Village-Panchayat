import { Injectable } from '@angular/core';
import { CertificateStatus } from '../models/certificate.models';
import { ComplaintStatus } from '../models/complaint.models';
import { RawUserRole } from './session.service';

export type WorkflowStatus = 'SUBMITTED' | 'IN_REVIEW' | 'VERIFIED' | 'APPROVED' | 'ISSUED' | 'REJECTED';
export type WorkflowEntity = 'certificate' | 'complaint';

export interface WorkflowAction {
  toStatus: WorkflowStatus;
  label: string;
  successMessage: string;
  requiresReason?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WorkflowEngineService {
  private readonly statusOrder: WorkflowStatus[] = ['SUBMITTED', 'IN_REVIEW', 'VERIFIED', 'APPROVED', 'ISSUED'];

  normalizeStatus(status: string | null | undefined): WorkflowStatus {
    const normalized = (status || '').toUpperCase();
    const aliases: Record<string, WorkflowStatus> = {
      SUBMITTED: 'SUBMITTED',
      PENDING: 'SUBMITTED',
      IN_REVIEW: 'IN_REVIEW',
      MANAGER_REVIEWED: 'IN_REVIEW',
      VERIFIED: 'VERIFIED',
      ASSIGNED: 'VERIFIED',
      IN_PROGRESS: 'APPROVED',
      APPROVED: 'APPROVED',
      RESOLVED: 'ISSUED',
      CLOSED: 'ISSUED',
      ESCALATED: 'APPROVED',
      SLA_BREACHED: 'APPROVED',
      ISSUED: 'ISSUED',
      REJECTED: 'REJECTED',
      RAISED: 'SUBMITTED'
    };
    return aliases[normalized] ?? 'SUBMITTED';
  }

  getStatusClass(status: string | null | undefined) {
    const normalized = this.normalizeStatus(status);

    switch (normalized) {
      case 'IN_REVIEW':
        return 'status-in-review';
      case 'VERIFIED':
        return 'status-verified';
      case 'APPROVED':
        return 'status-approved';
      case 'ISSUED':
        return 'status-issued';
      case 'REJECTED':
        return 'status-rejected';
      default:
        return 'status-submitted';
    }
  }

  getTimelineDatesForCertificate(application: unknown) {
    return {
      SUBMITTED: this.readDate(application, ['createdAt', 'submittedAt']),
      IN_REVIEW: this.readDate(application, ['managerReviewedAt', 'reviewedAt', 'updatedAt']),
      VERIFIED: this.readDate(application, ['verifiedAt', 'verificationCompletedAt']),
      APPROVED: this.readDate(application, ['approvedAt']),
      ISSUED: this.readDate(application, ['issuedAt']),
      REJECTED: this.readDate(application, ['rejectedAt'])
    } satisfies Partial<Record<WorkflowStatus, string | null | undefined>>;
  }

  getTimelineDatesForComplaint(complaint: unknown, history: unknown[] = []) {
    const statusDates: Partial<Record<WorkflowStatus, string | null | undefined>> = {
      SUBMITTED: this.readDate(complaint, ['createdAt', 'submittedAt']),
      IN_REVIEW: this.readDate(history.find((item) => this.normalizeStatus(this.readStatus(item, 'newStatus')) === 'IN_REVIEW'), ['changedAt']),
      VERIFIED: this.readDate(complaint, ['reviewedAt', 'verifiedAt']),
      APPROVED: this.readDate(history.find((item) => ['APPROVED', 'IN_PROGRESS', 'ESCALATED', 'SLA_BREACHED'].includes(this.readStatus(item, 'newStatus'))), ['changedAt']),
      ISSUED: this.readDate(complaint, ['resolvedAt', 'closedAt', 'updatedAt']),
      REJECTED: this.readDate(history.find((item) => this.normalizeStatus(this.readStatus(item, 'newStatus')) === 'REJECTED'), ['changedAt'])
    };

    for (const item of history) {
      const step = this.normalizeStatus(this.readStatus(item, 'newStatus'));
      const changedAt = this.readDate(item, ['changedAt']);
      if (!statusDates[step] && changedAt) {
        statusDates[step] = changedAt;
      }
    }

    return statusDates;
  }

  canDownload(status: CertificateStatus | string, certificateUrl?: string | null) {
    return this.normalizeStatus(status) === 'ISSUED' && !!certificateUrl;
  }

  getAllowedActions(role: RawUserRole, status: WorkflowStatus, entity: WorkflowEntity): WorkflowAction[] {
    const normalizedRole = (role || '').toUpperCase() as RawUserRole;
    const rejectMessage = entity === 'certificate' ? 'Certificate rejected successfully' : 'Complaint rejected successfully';

    if (normalizedRole === 'MANAGER' && status === 'SUBMITTED') {
      return [{ toStatus: 'IN_REVIEW', label: 'Move To In Review', successMessage: 'Application moved to In Review' }];
    }

    if (normalizedRole === 'VERIFIER' && status === 'IN_REVIEW') {
      return [{ toStatus: 'VERIFIED', label: 'Verify', successMessage: 'Verified successfully' }];
    }

    if (['ADMIN', 'PANCHAYAT_ADMIN', 'SUPER_ADMIN'].includes(normalizedRole)) {
      if (status === 'VERIFIED') {
        return [
          { toStatus: 'APPROVED', label: 'Approve', successMessage: 'Approved successfully' },
          { toStatus: 'REJECTED', label: 'Reject', successMessage: rejectMessage, requiresReason: true }
        ];
      }
      if (status === 'APPROVED') {
        return [
          { toStatus: 'ISSUED', label: 'Issue', successMessage: entity === 'certificate' ? 'Certificate issued' : 'Complaint issued' },
          { toStatus: 'REJECTED', label: 'Reject', successMessage: rejectMessage, requiresReason: true }
        ];
      }
      if (status === 'SUBMITTED' || status === 'IN_REVIEW') {
        return [{ toStatus: 'REJECTED', label: 'Reject', successMessage: rejectMessage, requiresReason: true }];
      }
    }

    return [];
  }

  getTimeline(status: WorkflowStatus, dates: Partial<Record<WorkflowStatus, string | null | undefined>>) {
    const currentIndex = status === 'REJECTED'
      ? Math.max(0, this.statusOrder.findIndex((step) => !!dates[step]))
      : this.statusOrder.indexOf(status);

    const steps = this.statusOrder.map((step, index) => ({
      step,
      label: this.toLabel(step),
      date: dates[step] ?? null,
      state: index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'
    }));

    if (status === 'REJECTED') {
      steps.push({
        step: 'REJECTED' as WorkflowStatus,
        label: 'Rejected',
        date: dates.REJECTED ?? null,
        state: 'current'
      });
    }

    return steps;
  }

  toLabel(status: WorkflowStatus | CertificateStatus | ComplaintStatus | string) {
    const rawStatus = (status || '').toString().toUpperCase();
    const passthroughLabels: Record<string, string> = {
      ASSIGNED: 'Assigned',
      IN_PROGRESS: 'In Progress',
      RESOLVED: 'Resolved',
      CLOSED: 'Closed',
      ESCALATED: 'Escalated',
      SLA_BREACHED: 'SLA Breached',
      RAISED: 'Submitted'
    };

    if (passthroughLabels[rawStatus]) {
      return passthroughLabels[rawStatus];
    }

    const normalized = this.normalizeStatus(status);
    const labels: Record<WorkflowStatus, string> = {
      SUBMITTED: 'Submitted',
      IN_REVIEW: 'In Review',
      VERIFIED: 'Verified',
      APPROVED: 'Approved',
      ISSUED: 'Issued',
      REJECTED: 'Rejected'
    };
    return labels[normalized];
  }

  private readDate(source: unknown, keys: string[]) {
    const record = this.toRecord(source);
    for (const key of keys) {
      const value = record?.[key];
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }

    return null;
  }

  private readStatus(source: unknown, key: string) {
    const value = this.toRecord(source)?.[key];
    return typeof value === 'string' ? value : '';
  }

  private toRecord(source: unknown) {
    return source && typeof source === 'object' ? source as Record<string, unknown> : null;
  }
}

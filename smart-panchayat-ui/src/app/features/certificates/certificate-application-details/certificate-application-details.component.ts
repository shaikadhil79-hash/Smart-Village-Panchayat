import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, interval } from 'rxjs';
import { CertificateApplication, CertificateDocument, CertificateFullDetails, CertificateStatus } from '../../../core/models/certificate.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../certificate-refresh.constants';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

type TimelineStepState = 'done' | 'current' | 'upcoming';

interface TimelineStep {
  label: string;
  date: string | null | undefined;
  state: TimelineStepState;
}

@Component({
  selector: 'app-certificate-application-details',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './certificate-application-details.component.html',
  styleUrl: './certificate-application-details.component.css'
})
export class CertificateApplicationDetailsComponent implements OnInit {
  loading = false;
  refreshing = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  details: CertificateFullDetails | null = null;
  applicationId: number | null = null;

  downloadingIssued = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly certificateService: CertificateService,
    private readonly apiMessage: ApiMessageService,
    private readonly feedback: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isFinite(id) || id <= 0) {
        this.router.navigate(['/certificates/my-applications']);
        return;
      }

      this.applicationId = id;
      this.loadDetails(id);
    });

    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.applicationId != null) {
          this.loadDetails(this.applicationId, true);
        }
      });
  }

  loadDetails(id: number, isBackgroundRefresh = false) {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.loading = true;
    this.refreshing = isBackgroundRefresh && this.details != null;

    this.certificateService
      .getFullCertificateDetails(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
          this.refreshing = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (details) => {
          this.details = details;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, 'Unable to load certificate details.');
          this.cdr.markForCheck();
        }
      });
  }

  backToApplications() {
    this.router.navigate(['/certificates/my-applications']);
  }

  goToApplyPage() {
    this.router.navigate(['/certificates/apply']);
  }

  formatCertificateType(type: string) {
    const labels: Record<string, string> = {
      BIRTH: 'Birth',
      INCOME: 'Income',
      COMMUNITY: 'Community'
    };
    return labels[type] ?? type;
  }

  formatStatus(status: string) {
    return this.workflow.toLabel(status);
  }

  getStatusClass(status: CertificateStatus) {
    switch (status) {
      case 'VERIFIED':
        return 'status-verified';
      case 'APPROVED':
      case 'ISSUED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  }

  getProgressSteps(application: CertificateApplication): TimelineStep[] {
    const status = this.workflow.normalizeStatus(application.status);
    const history = this.details?.statusHistory ?? [];
    const statusDates: Partial<Record<'SUBMITTED' | 'IN_REVIEW' | 'VERIFIED' | 'APPROVED' | 'ISSUED' | 'REJECTED', string | null>> = {
      SUBMITTED: history.find((item) => item.newStatus === 'SUBMITTED')?.changedAt ?? application.appliedDate ?? null,
      IN_REVIEW: history.find((item) => item.newStatus === 'IN_REVIEW')?.changedAt ?? application.managerReviewedDate ?? null,
      VERIFIED: history.find((item) => item.newStatus === 'VERIFIED')?.changedAt ?? application.verifiedDate ?? null,
      APPROVED: history.find((item) => item.newStatus === 'APPROVED')?.changedAt ?? application.approvedDate ?? null,
      ISSUED: history.find((item) => item.newStatus === 'ISSUED')?.changedAt ?? null,
      REJECTED: history.find((item) => item.newStatus === 'REJECTED')?.changedAt ?? application.approvedDate ?? null
    };

    return this.workflow.getTimeline(status, statusDates).map((item) => ({
      label: item.label,
      date: item.date,
      state: item.state as TimelineStepState
    }));
  }

  formatProgressDate(value?: string | null) {
    if (!value) {
      return 'Awaiting update';
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getDownloadUrl(downloadUrl: string) {
    return this.certificateService.resolveDownloadUrl(downloadUrl);
  }

  downloadDocument(event: Event, document: CertificateDocument) {
    event.preventDefault();

    this.certificateService.getProtectedDocument(document.downloadUrl).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = window.document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = this.getFileName(document);
        anchor.target = '_blank';
        anchor.click();
        URL.revokeObjectURL(objectUrl);
        this.feedback.success('Certificate downloaded successfully');
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to download the document.');
        this.feedback.error('Unable to download certificate');
      }
    });
  }

  downloadIssuedCertificate(event: Event) {
    event.preventDefault();

    const application = this.details?.application;
    if (!application) {
      return;
    }

    const canDownload = this.workflow.canDownload(application.status, application.certificateUrl);
    if (!canDownload) {
      this.feedback.warning('Certificate is not issued yet');
      return;
    }

    this.downloadingIssued = true;
    this.certificateService.downloadIssuedCertificate(application.id).pipe(
      finalize(() => {
        this.downloadingIssued = false;
        this.cdr.markForCheck();
      })
    ).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = window.document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = this.getIssuedCertificateFileName(application);
        anchor.target = '_blank';
        anchor.click();
        URL.revokeObjectURL(objectUrl);
        this.feedback.success('Certificate downloaded successfully');
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to download the issued certificate.');
        this.feedback.error('Unable to download certificate');
      }
    });
  }

  private getFileName(document: CertificateDocument) {
    const source = document.fileUrl || document.downloadUrl || document.documentType;
    const normalized = source.replace(/\\/g, '/');
    const fileName = normalized.split('/').pop();
    return fileName && fileName.trim().length ? fileName : `${document.documentType}.file`;
  }

  private getIssuedCertificateFileName(application: CertificateApplication) {
    const certificateNumber = application.certificateNumber?.trim() || `certificate-${application.id}`;
    return `${certificateNumber}.pdf`;
  }
}

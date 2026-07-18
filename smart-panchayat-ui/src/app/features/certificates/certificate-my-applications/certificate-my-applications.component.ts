import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize, interval } from 'rxjs';
import { CertificateApplication, CertificateStatus } from '../../../core/models/certificate.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { SessionService } from '../../../core/services/session.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../certificate-refresh.constants';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

@Component({
  selector: 'app-certificate-my-applications',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './certificate-my-applications.component.html',
  styleUrl: './certificate-my-applications.component.css'
})
export class CertificateMyApplicationsComponent implements OnInit {
  applications: CertificateApplication[] = [];
  loading = false;
  refreshing = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';

  constructor(
    private readonly certificateService: CertificateService,
    private readonly session: SessionService,
    private readonly apiMessage: ApiMessageService,
    private readonly workflow: WorkflowEngineService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.loadApplications();
    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadApplications(true));
  }

  loadApplications(isBackgroundRefresh = false) {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.loading = true;
    this.refreshing = isBackgroundRefresh && this.applications.length > 0;

    this.certificateService
      .getMyCertificates(this.session.userId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
          this.refreshing = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (applications) => {
          this.applications = applications ?? [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, 'Unable to load certificate applications.');
          this.cdr.markForCheck();
        }
      });
  }

  openApplication(applicationId: number) {
    this.router.navigate(['/certificates', applicationId]);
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
}

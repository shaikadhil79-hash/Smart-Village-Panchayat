import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, interval, of, switchMap } from 'rxjs';
import {
  CERTIFICATE_TYPES,
  CertificateDocument,
  CertificateStatus,
  CertificateType
} from '../../../core/models/certificate.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../certificate-refresh.constants';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

const ADMIN_CERTIFICATE_TEXT = {
  title: { en: 'Admin Certificate Review', ta: 'Admin Certificate Review', hi: 'Admin Certificate Review' },
  subtitle: {
    en: 'Review verified applications, approve them, and issue the final signed certificate PDF.',
    ta: 'Review verified applications, approve them, and issue the final signed certificate PDF.',
    hi: 'Review verified applications, approve them, and issue the final signed certificate PDF.'
  },
  reviewQueue: { en: 'Review Queue', ta: 'Review Queue', hi: 'Review Queue' },
  refreshQueue: { en: 'Refresh admin review queue', ta: 'Refresh admin review queue', hi: 'Refresh admin review queue' },
  status: { en: 'Status', ta: 'Status', hi: 'Status' },
  allStatuses: { en: 'All statuses', ta: 'All statuses', hi: 'All statuses' },
  certificateType: { en: 'Certificate Type', ta: 'Certificate Type', hi: 'Certificate Type' },
  allTypes: { en: 'All types', ta: 'All types', hi: 'All types' },
  applyFilters: { en: 'Apply Filters', ta: 'Apply Filters', hi: 'Apply Filters' },
  loading: { en: 'Loading review queue...', ta: 'Loading review queue...', hi: 'Loading review queue...' },
  refreshing: { en: 'Refreshing...', ta: 'Refreshing...', hi: 'Refreshing...' },
  noCertificates: { en: 'No certificate applications found for the selected filters.', ta: 'No certificate applications found for the selected filters.', hi: 'No certificate applications found for the selected filters.' },
  type: { en: 'Type', ta: 'Type', hi: 'Type' },
  applicant: { en: 'Applicant', ta: 'Applicant', hi: 'Applicant' },
  decisionPanel: { en: 'Decision Panel', ta: 'Decision Panel', hi: 'Decision Panel' },
  refreshSelected: { en: 'Refresh selected certificate', ta: 'Refresh selected certificate', hi: 'Refresh selected certificate' },
  selectHint: { en: 'Select a certificate to review the full application.', ta: 'Select a certificate to review the full application.', hi: 'Select a certificate to review the full application.' },
  application: { en: 'Application', ta: 'Application', hi: 'Application' },
  details: { en: 'Details', ta: 'Details', hi: 'Details' },
  documents: { en: 'Documents', ta: 'Documents', hi: 'Documents' },
  officerRemarks: { en: 'Officer remarks', ta: 'Officer remarks', hi: 'Officer remarks' },
  rejectWithReason: { en: 'Reject With Reason', ta: 'Reject With Reason', hi: 'Reject With Reason' },
  rejectionPlaceholder: { en: 'Reason for rejection', ta: 'Reason for rejection', hi: 'Reason for rejection' },
  approve: { en: 'Approve', ta: 'Approve', hi: 'Approve' },
  reject: { en: 'Reject', ta: 'Reject', hi: 'Reject' },
  issue: { en: 'Issue Signed PDF', ta: 'Issue Signed PDF', hi: 'Issue Signed PDF' },
  signedPdf: { en: 'Signed Certificate PDF', ta: 'Signed Certificate PDF', hi: 'Signed Certificate PDF' },
  issueHint: {
    en: 'After approval, upload the final signed certificate PDF to release it to the citizen.',
    ta: 'After approval, upload the final signed certificate PDF to release it to the citizen.',
    hi: 'After approval, upload the final signed certificate PDF to release it to the citizen.'
  },
  download: { en: 'Download', ta: 'Download', hi: 'Download' },
  loadError: { en: 'Unable to load the admin review list.', ta: 'Unable to load the admin review list.', hi: 'Unable to load the admin review list.' },
  detailsError: { en: 'Unable to load certificate details.', ta: 'Unable to load certificate details.', hi: 'Unable to load certificate details.' },
  approveSuccess: { en: 'Certificate approved successfully.', ta: 'Certificate approved successfully.', hi: 'Certificate approved successfully.' },
  approveError: { en: 'Unable to approve the certificate.', ta: 'Unable to approve the certificate.', hi: 'Unable to approve the certificate.' },
  issueRequired: { en: 'Please choose the signed certificate PDF before issuing.', ta: 'Please choose the signed certificate PDF before issuing.', hi: 'Please choose the signed certificate PDF before issuing.' },
  issueSuccess: { en: 'Signed certificate uploaded and issued successfully.', ta: 'Signed certificate uploaded and issued successfully.', hi: 'Signed certificate uploaded and issued successfully.' },
  issueError: { en: 'Unable to issue the signed certificate.', ta: 'Unable to issue the signed certificate.', hi: 'Unable to issue the signed certificate.' },
  rejectionRequired: { en: 'A rejection reason is required.', ta: 'A rejection reason is required.', hi: 'A rejection reason is required.' },
  rejectSuccess: { en: 'Certificate rejected successfully.', ta: 'Certificate rejected successfully.', hi: 'Certificate rejected successfully.' },
  rejectError: { en: 'Unable to reject the certificate.', ta: 'Unable to reject the certificate.', hi: 'Unable to reject the certificate.' },
  downloadError: { en: 'Unable to download the document.', ta: 'Unable to download the document.', hi: 'Unable to download the document.' }
} as const;

@Component({
  selector: 'app-certificate-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './certificate-admin.component.html',
  styleUrl: './certificate-admin.component.css'
})
export class CertificateAdminComponent implements OnInit {
  certificates: any[] = [];
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedCertificate: any = null;
  loading = false;
  refreshing = false;
  selectedApplicationId: number | null = null;
  filterStatus: CertificateStatus | '' = '';
  filterType: CertificateType | '' = '';
  rejectionReason = '';
  signedCertificateFile: File | null = null;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  actionLoading = false;
  readonly types = CERTIFICATE_TYPES;

  constructor(
    private certificateService: CertificateService,
    private session: SessionService,
    private apiMessage: ApiMessageService,
    private readonly dashboardService: DashboardService,
    private readonly feedback: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    public language: LanguageService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.loadReviewList();
    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadReviewList(true));
  }

  loadReviewList(isBackgroundRefresh = false) {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.loading = true;
    this.refreshing = isBackgroundRefresh && this.hasListData();

    this.certificateService
      .getAdminReviewList(this.filterStatus || undefined, this.filterType || undefined)
      .pipe(
        switchMap((certificates) => {
          const nextId = this.getNextSelectionId(certificates);
          const details$ = nextId
            ? this.certificateService.getFullCertificateDetails(nextId).pipe(
                catchError((error) => {
                  this.messageTone = 'error';
                  this.message = this.apiMessage.getErrorMessage(error, this.t('detailsError'));
                  return of(null);
                })
              )
            : of(null);

          return forkJoin({
            certificates: of(certificates),
            nextId: of(nextId),
            details: details$
          });
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
          this.refreshing = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: ({ certificates, nextId, details }) => {
          this.certificates = certificates ?? [];
          this.applySelectionState(nextId, details);
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, this.t('loadError'));
          this.cdr.markForCheck();
        }
      });
  }

  refreshSelectedCertificate() {
    const selectedId = this.selectedCertificate?.application?.id ?? this.selectedApplicationId;
    if (!selectedId) {
      this.loadReviewList();
      return;
    }

    this.selectCertificate(selectedId);
  }

  selectCertificate(id: number) {
    this.message = '';
    this.certificateService
      .getFullCertificateDetails(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (details) => {
          this.applySelectionState(id, details);
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, this.t('detailsError'));
          this.cdr.markForCheck();
        }
      });
  }

  selectRow(row: any, index?: number) {
    this.selectedRowId = row?.id ?? index ?? null;
    if (row?.id != null) {
      this.selectCertificate(row.id);
    }
  }

  approveSelected() {
    const application = this.selectedCertificate?.application;
    if (!application) {
      return;
    }

    this.actionLoading = true;
    this.certificateService.approveCertificate(application.id, this.session.userId).pipe(
      finalize(() => {
        this.actionLoading = false;
        this.cdr.markForCheck();
      })
    ).subscribe({
      next: (response) => {
        this.messageTone = 'success';
        this.message = this.apiMessage.getSuccessMessage(response, this.t('approveSuccess'));
        this.feedback.success(this.message || 'Application approved');
        this.applyLocalStatusUpdate('APPROVED');
        this.filterStatus = '';
        this.refreshDashboardSummary();
        this.loadReviewList(true);
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('approveError'));
        this.feedback.error(this.message);
      }
    });
  }

  onSignedCertificateSelected(event: Event) {
    const input = event.target as HTMLInputElement | null;
    this.signedCertificateFile = input?.files?.[0] ?? null;
  }

  issueSelected() {
    const application = this.selectedCertificate?.application;
    if (!application) {
      return;
    }

    if (!this.signedCertificateFile) {
      this.messageTone = 'error';
      this.message = this.t('issueRequired');
      this.feedback.warning('Please fill all required fields');
      return;
    }

    this.actionLoading = true;
    this.certificateService.issueCertificate(application.id, this.session.userId, this.signedCertificateFile).pipe(
      finalize(() => {
        this.actionLoading = false;
        this.cdr.markForCheck();
      })
    ).subscribe({
      next: (response) => {
        this.messageTone = 'success';
        this.message = this.apiMessage.getSuccessMessage(response, this.t('issueSuccess'));
        this.feedback.success(this.message || 'Certificate issued successfully');
        this.applyLocalStatusUpdate('ISSUED');
        this.signedCertificateFile = null;
        this.filterStatus = '';
        this.refreshDashboardSummary();
        this.loadReviewList(true);
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('issueError'));
        this.feedback.error(this.message);
      }
    });
  }

  rejectSelected() {
    const application = this.selectedCertificate?.application;
    if (!application) {
      return;
    }

    this.feedback.promptRejectionReason('Reject Certificate', 'Provide a rejection reason').subscribe((reason) => {
      if (!reason) {
        return;
      }

      this.actionLoading = true;
      this.certificateService
        .rejectCertificate(application.id, this.session.userId, reason)
        .pipe(finalize(() => {
          this.actionLoading = false;
          this.cdr.markForCheck();
        }))
        .subscribe({
          next: (response) => {
            this.messageTone = 'success';
            this.message = this.apiMessage.getSuccessMessage(response, this.t('rejectSuccess'));
            this.feedback.success(this.message || 'Application rejected');
            this.applyLocalStatusUpdate('REJECTED', { rejectionReason: reason });
            this.rejectionReason = '';
            this.signedCertificateFile = null;
            this.loadReviewList(true);
          },
          error: (error) => {
            this.messageTone = 'error';
            this.message = this.apiMessage.getErrorMessage(error, this.t('rejectError'));
            this.feedback.error(this.message);
          }
        });
    });
  }

  getStatusClass(status: string) {
    return this.workflow.getStatusClass(status);
  }

  formatStatus(status: string) {
    return this.workflow.toLabel(status);
  }

  formatCertificateType(type: string) {
    const typeMap: Record<string, { en: string; ta: string; hi: string }> = {
      BIRTH: { en: 'Birth', ta: 'Birth', hi: 'Birth' },
      INCOME: { en: 'Income', ta: 'Income', hi: 'Income' },
      COMMUNITY: { en: 'Community', ta: 'Community', hi: 'Community' }
    };
    const localized = typeMap[type];
    return localized ? localized[this.language.currentLanguage] : type;
  }

  private refreshDashboardSummary() {
    this.dashboardService
      .refreshSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => undefined });
  }

  getDownloadUrl(downloadUrl: string) {
    return this.certificateService.resolveDownloadUrl(downloadUrl);
  }

  getDetailSections() {
    const certificateType = this.selectedCertificate?.application?.certificateType as string | undefined;
    const details = this.selectedCertificate?.details ?? [];
    const order = this.getSectionOrder(certificateType);
    const grouped = new Map<string, Array<{ key: string; label: string; value: string }>>();

    for (const detail of details) {
      const section = this.getDetailSection(certificateType, detail.fieldKey);
      const items = grouped.get(section) ?? [];
      items.push({
        key: detail.fieldKey,
        label: this.formatDetailLabel(detail.fieldKey),
        value: this.formatDetailValue(detail.fieldKey, detail.fieldValue)
      });
      grouped.set(section, items);
    }

    return [...grouped.entries()]
      .sort((left, right) => (order[left[0]] ?? 99) - (order[right[0]] ?? 99))
      .map(([title, items]) => ({ title, items }));
  }

  formatDocumentType(type: string) {
    const labels: Record<string, string> = {
      PHOTO: 'Photo',
      ADDRESS_PROOF: 'Address Proof',
      COMMUNITY_PROOF: 'Community Proof',
      AGE_PROOF: 'Age Proof',
      SELF_DECLARATION: 'Self Declaration',
      INCOME_PROOF: 'Income Proof',
      HOSPITAL_REPORT: 'Hospital Report',
      BIRTH_PROOF: 'Birth Proof'
    };
    return labels[type] ?? type.replace(/_/g, ' ');
  }

  get selectedCertificateTitle() {
    return this.selectedCertificate?.application?.applicantName || '';
  }

  get selectedTimeline() {
    const application = this.selectedCertificate?.application;
    return application
      ? this.workflow.getTimeline(
          this.workflow.normalizeStatus(application.status),
          this.workflow.getTimelineDatesForCertificate(application)
        )
      : [];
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
        this.message = this.apiMessage.getErrorMessage(error, this.t('downloadError'));
        this.feedback.error('Unable to download certificate');
      }
    });
  }

  t(key: keyof typeof ADMIN_CERTIFICATE_TEXT) {
    return ADMIN_CERTIFICATE_TEXT[key][this.language.currentLanguage] ?? ADMIN_CERTIFICATE_TEXT[key].en;
  }

  private getFileName(document: CertificateDocument) {
    const source = document.fileUrl || document.downloadUrl || document.documentType;
    const normalized = source.replace(/\\/g, '/');
    const fileName = normalized.split('/').pop();
    return fileName && fileName.trim().length ? fileName : `${document.documentType}.file`;
  }

  private getSectionOrder(certificateType?: string) {
    if (certificateType === 'BIRTH') {
      return {
        'Legal Information': 1,
        'Child Information': 2,
        "Father's Information": 3,
        "Mother's Information": 4,
        'Birth-time Address': 5,
        'Permanent Address': 6,
        'Place of Birth': 7,
        'Mother Residence': 8,
        'Statistical Information': 9,
        'Other Details': 10
      } as Record<string, number>;
    }

    if (certificateType === 'INCOME') {
      return {
        'Applicant Detail': 1,
        'Current Address': 2,
        'Permanent Address': 3,
        'Contact Detail': 4,
        'Family Detail': 5,
        'Income Detail': 6,
        'Other Details': 7
      } as Record<string, number>;
    }

    return {
      'Applicant Detail': 1,
      'Current Address': 2,
      'Permanent Address': 3,
      'Contact Detail': 4,
      'Community Detail': 5,
      'Other Details': 6
    } as Record<string, number>;
  }

  private getDetailSection(certificateType: string | undefined, fieldKey: string) {
    if (certificateType === 'BIRTH') {
      if (['stateOfOccurrence', 'primaryLanguage', 'secondaryLanguage', 'reportingDate'].includes(fieldKey)) return 'Legal Information';
      if (fieldKey.startsWith('child') || fieldKey === 'dateOfBirth' || fieldKey === 'confirmDateOfBirth' || fieldKey === 'timeOfBirth' || fieldKey === 'gender') return 'Child Information';
      if (fieldKey.startsWith('father') && !['fatherReligion', 'fatherEducation', 'fatherOccupation'].includes(fieldKey)) return "Father's Information";
      if (fieldKey.startsWith('mother') && !fieldKey.startsWith('motherResidence') && !['motherReligion', 'motherEducation', 'motherOccupation', 'motherAgeAtMarriage', 'motherAgeAtBirth'].includes(fieldKey)) return "Mother's Information";
      if (fieldKey.startsWith('parentsAddress')) return 'Birth-time Address';
      if (fieldKey.startsWith('permanentAddress')) return 'Permanent Address';
      if (fieldKey.startsWith('birthPlace') || fieldKey === 'placeOfBirth' || fieldKey === 'registrationUnit' || fieldKey === 'hospitalName') return 'Place of Birth';
      if (fieldKey.startsWith('motherResidence')) return 'Mother Residence';
      if (['fatherReligion', 'fatherEducation', 'fatherOccupation', 'motherReligion', 'motherEducation', 'motherOccupation', 'motherAgeAtMarriage', 'motherAgeAtBirth', 'childrenBornAlive', 'deliveryAttentionType', 'deliveryMethod', 'birthWeight', 'pregnancyDurationWeeks', 'certificateLanguage', 'declarationAccepted'].includes(fieldKey)) return 'Statistical Information';
      return 'Other Details';
    }

    if (certificateType === 'INCOME') {
      if (['appellation', 'gender', 'relationship', 'fatherOrGuardianName', 'motherName', 'religion', 'community', 'occupation', 'dateOfBirth', 'maritalStatus'].includes(fieldKey)) return 'Applicant Detail';
      if (fieldKey.startsWith('current')) return 'Current Address';
      if (fieldKey.startsWith('permanent')) return 'Permanent Address';
      if (['phoneNumber', 'mobileNumber', 'email'].includes(fieldKey)) return 'Contact Detail';
      if (['totalFamilyMembers', 'familyMembersJson'].includes(fieldKey)) return 'Family Detail';
      if (['sourceOfIncome', 'otherIncomeSource', 'monthlyIncome', 'annualIncome', 'grandTotal'].includes(fieldKey)) return 'Income Detail';
      return 'Other Details';
    }

    if (['appellation', 'relationship', 'fatherOrGuardianName', 'motherName', 'dateOfBirth', 'maritalStatus', 'occupation'].includes(fieldKey)) return 'Applicant Detail';
    if (fieldKey.startsWith('current')) return 'Current Address';
    if (fieldKey.startsWith('permanent')) return 'Permanent Address';
    if (['phoneNumber', 'mobileNumber', 'email'].includes(fieldKey)) return 'Contact Detail';
    if (['fatherCommunity', 'fatherCaste', 'motherCommunity', 'motherCaste', 'requestedCommunity', 'requestedCaste'].includes(fieldKey)) return 'Community Detail';
    return 'Other Details';
  }

  private formatDetailLabel(fieldKey: string) {
    const labels: Record<string, string> = {
      fatherOrGuardianName: 'Father / Husband / Guardian Name',
      motherName: "Mother's Name",
      currentRevenueVillage: 'Current Revenue Village',
      permanentRevenueVillage: 'Permanent Revenue Village',
      familyMembersJson: 'Family Members',
      sourceOfIncome: 'Source of Income',
      otherIncomeSource: 'Other Income Source',
      childrenBornAlive: 'Children Born Alive',
      deliveryAttentionType: 'Type of Attention at Delivery',
      deliveryMethod: 'Method of Delivery',
      pregnancyDurationWeeks: 'Pregnancy Duration (Weeks)',
      permanentAddressSameAsCurrent: 'Permanent Address Same As Current',
      permanentAddressSameAsBirth: 'Permanent Address Same As Birth-time Address',
      birthPlaceSameAsParentsAddress: 'Birth Place Same As Parents Address',
      motherResidenceSameAsParentsAddress: 'Mother Residence Same As Parents Address'
    };
    return labels[fieldKey] ?? fieldKey.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (value) => value.toUpperCase());
  }

  private formatDetailValue(fieldKey: string, value: string) {
    if (fieldKey === 'familyMembersJson') {
      try {
        return JSON.parse(value)
          .map((member: Record<string, unknown>) => `${member['name']} (${member['relationship']}, ${member['annualIncome'] ?? member['monthlyIncome'] ?? '-'})`)
          .join('; ');
      } catch {
        return value;
      }
    }

    if (value === 'true') {
      return 'Yes';
    }

    if (value === 'false') {
      return 'No';
    }

    return value;
  }

  private hasListData() {
    return this.certificates.length > 0;
  }

  private getNextSelectionId(certificates: any[]) {
    return certificates.find((item) => item.id === this.selectedApplicationId)?.id ?? certificates[0]?.id ?? null;
  }

  private applySelectionState(nextId: number | null, details: any | null) {
    const previousId = this.selectedApplicationId;
    const selectionChanged = nextId !== previousId;

    if (!nextId) {
      this.clearSelection();
      return;
    }

    this.selectedId = nextId;
    this.selectedRowId = nextId;
    this.selectedApplicationId = nextId;

    if (details) {
      this.selectedCertificate = details;
      this.selectedApplicationId = details.application?.id ?? nextId;
      if (selectionChanged) {
        this.rejectionReason = details.application?.rejectionReason ?? '';
        this.signedCertificateFile = null;
      }
      return;
    }

    if (selectionChanged) {
      this.selectedCertificate = null;
      this.rejectionReason = '';
      this.signedCertificateFile = null;
    }
  }

  private clearSelection() {
    this.selectedCertificate = null;
    this.selectedApplicationId = null;
    this.selectedId = null;
    this.selectedRowId = null;
    this.rejectionReason = '';
    this.signedCertificateFile = null;
  }

  private applyLocalStatusUpdate(status: CertificateStatus, extraFields: Record<string, unknown> = {}) {
    if (!this.selectedCertificate?.application) {
      return;
    }

    const timestampField = status === 'APPROVED'
      ? { approvedAt: new Date().toISOString() }
      : status === 'ISSUED'
        ? { issuedAt: new Date().toISOString() }
        : status === 'REJECTED'
          ? { rejectedAt: new Date().toISOString() }
          : {};

    this.selectedCertificate = {
      ...this.selectedCertificate,
      application: {
        ...this.selectedCertificate.application,
        ...timestampField,
        ...extraFields,
        status
      }
    };

    this.certificates = this.certificates.map((item) =>
      item.id === this.selectedCertificate.application.id
        ? { ...item, ...timestampField, status }
        : item
    );
  }
}

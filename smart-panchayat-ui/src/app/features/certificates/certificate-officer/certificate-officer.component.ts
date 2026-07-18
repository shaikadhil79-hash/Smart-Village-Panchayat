import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, interval, of, switchMap, throwError } from 'rxjs';
import { CertificateDocument } from '../../../core/models/certificate.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { ManagedUser } from '../../../core/services/auth.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { UserDirectoryService } from '../../../core/services/user-directory.service';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../certificate-refresh.constants';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

const OFFICER_CERTIFICATE_TEXT = {
  title: { en: 'Officer Certificates', ta: 'அலுவலர் சான்றிதழ்கள்', hi: 'अधिकारी प्रमाणपत्र' },
  subtitle: {
    en: 'Work through pending and assigned certificate requests, verify proofs, and add remarks.',
    ta: 'நிலுவையிலும் ஒதுக்கப்பட்டதுமான சான்றிதழ் கோரிக்கைகளை பரிசீலித்து, ஆதாரங்களை சரிபார்த்து, குறிப்புகள் சேர்க்கவும்.',
    hi: 'लंबित और असाइन प्रमाणपत्र अनुरोधों पर काम करें, प्रमाण सत्यापित करें और टिप्पणियां जोड़ें।'
  },
  total: { en: 'Total', ta: 'மொத்தம்', hi: 'कुल' },
  pending: { en: 'Pending', ta: 'நிலுவையில்', hi: 'लंबित' },
  verified: { en: 'Verified', ta: 'சரிபார்க்கப்பட்டது', hi: 'सत्यापित' },
  rejected: { en: 'Rejected', ta: 'நிராகரிக்கப்பட்டது', hi: 'अस्वीकृत' },
  assignedTab: { en: 'Assigned', ta: 'ஒதுக்கப்பட்டது', hi: 'असाइन' },
  pendingTab: { en: 'Pending', ta: 'நிலுவையில்', hi: 'लंबित' },
  refresh: { en: 'Refresh officer certificates', ta: 'அலுவலர் சான்றிதழ்களை புதுப்பிக்கவும்', hi: 'अधिकारी प्रमाणपत्र रीफ़्रेश करें' },
  loading: { en: 'Loading certificates...', ta: 'சான்றிதழ்கள் ஏற்றப்படுகின்றன...', hi: 'प्रमाणपत्र लोड हो रहे हैं...' },
  refreshing: { en: 'Refreshing...', ta: 'புதுப்பிக்கப்படுகிறது...', hi: 'रिफ़्रेश हो रहा है...' },
  noApplications: { en: 'No {tab} certificate applications found.', ta: '{tab} சான்றிதழ் விண்ணப்பங்கள் இல்லை.', hi: '{tab} प्रमाणपत्र आवेदन नहीं मिले।' },
  type: { en: 'Type', ta: 'வகை', hi: 'प्रकार' },
  status: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  applicant: { en: 'Applicant', ta: 'விண்ணப்பதாரர்', hi: 'आवेदक' },
  verificationPanel: { en: 'Verification Panel', ta: 'சரிபார்ப்பு பலகம்', hi: 'सत्यापन पैनल' },
  selectHint: { en: 'Select a certificate to view full details and verify it.', ta: 'முழு விவரங்களைப் பார்க்கவும், சரிபார்க்கவும் ஒரு சான்றிதழைத் தேர்ந்தெடுக்கவும்.', hi: 'पूरा विवरण देखने और सत्यापित करने के लिए एक प्रमाणपत्र चुनें।' },
  application: { en: 'Application', ta: 'விண்ணப்பம்', hi: 'आवेदन' },
  details: { en: 'Details', ta: 'விவரங்கள்', hi: 'विवरण' },
  documents: { en: 'Documents', ta: 'ஆவணங்கள்', hi: 'दस्तावेज़' },
  assignedOfficer: { en: 'Assigned officer', ta: 'ஒதுக்கப்பட்ட அலுவலர்', hi: 'असाइन अधिकारी' },
  verificationRemarks: { en: 'Verification Remarks', ta: 'சரிபார்ப்பு குறிப்புகள்', hi: 'सत्यापन टिप्पणियां' },
  remarksPlaceholder: { en: 'Enter verification remarks', ta: 'சரிபார்ப்பு குறிப்புகளை உள்ளிடவும்', hi: 'सत्यापन टिप्पणियां दर्ज करें' },
  verifyCertificate: { en: 'Verify Certificate', ta: 'சான்றிதழை சரிபார்க்கவும்', hi: 'प्रमाणपत्र सत्यापित करें' },
  download: { en: 'Download', ta: 'பதிவிறக்கவும்', hi: 'डाउनलोड' },
  verificationRequired: { en: 'Verification remarks are required.', ta: 'சரிபார்ப்பு குறிப்புகள் அவசியம்.', hi: 'सत्यापन टिप्पणियां आवश्यक हैं।' },
  verifySuccess: { en: 'Certificate verified successfully.', ta: 'சான்றிதழ் வெற்றிகரமாக சரிபார்க்கப்பட்டது.', hi: 'प्रमाणपत्र सफलतापूर्वक सत्यापित हुआ।' },
  verifyError: { en: 'Unable to verify certificate.', ta: 'சான்றிதழை சரிபார்க்க முடியவில்லை.', hi: 'प्रमाणपत्र सत्यापित नहीं हो सका।' },
  pendingError: { en: 'Unable to load pending certificates.', ta: 'நிலுவை சான்றிதழ்களை ஏற்ற முடியவில்லை.', hi: 'लंबित प्रमाणपत्र लोड नहीं हो सके।' },
  assignedError: { en: 'Unable to load assigned certificates.', ta: 'ஒதுக்கப்பட்ட சான்றிதழ்களை ஏற்ற முடியவில்லை.', hi: 'असाइन प्रमाणपत्र लोड नहीं हो सके।' },
  detailsError: { en: 'Unable to load certificate details.', ta: 'சான்றிதழ் விவரங்களை ஏற்ற முடியவில்லை.', hi: 'प्रमाणपत्र विवरण लोड नहीं हो सके।' },
  downloadError: { en: 'Unable to download the document.', ta: 'ஆவணத்தை பதிவிறக்க முடியவில்லை.', hi: 'दस्तावेज़ डाउनलोड नहीं हो सका।' }
} as const;

@Component({
  selector: 'app-certificate-officer',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './certificate-officer.component.html',
  styleUrl: './certificate-officer.component.css'
})
export class CertificateOfficerComponent implements OnInit {
  assigned: any[] = [];
  pending: any[] = [];
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedCertificate: any = null;
  selectedApplicationId: number | null = null;
  remarks = '';
  activeTab: 'assigned' | 'pending' = 'pending';
  loading = false;
  refreshing = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  actionLoading = false;
  counts = { total: 0, pending: 0, verified: 0, approved: 0, rejected: 0 };
  directoryUsers: ManagedUser[] = [];

  constructor(
    private certificateService: CertificateService,
    private session: SessionService,
    private apiMessage: ApiMessageService,
    private readonly feedback: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    private userDirectory: UserDirectoryService,
    public language: LanguageService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.loadDirectoryUsers();
    this.loadData();
    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadData(true));
  }

  loadData(isBackgroundRefresh = false) {
    if (this.loading) {
      return;
    }

    this.message = '';
    this.loading = true;
    this.refreshing = isBackgroundRefresh && this.hasListData();

    forkJoin({
      assigned: this.certificateService.getOfficerAssignedCertificates(this.session.userId).pipe(
        catchError((error) => throwError(() => ({ source: 'assigned' as const, error })))
      ),
      pending: this.certificateService.getOfficerPendingCertificates(this.session.userId).pipe(
        catchError((error) => throwError(() => ({ source: 'pending' as const, error })))
      ),
      counts: this.certificateService.getDashboardCounts({ officerId: this.session.userId }).pipe(
        catchError(() => of(this.counts))
      )
    })
      .pipe(
        switchMap(({ assigned, pending, counts }) => {
          const nextId = this.getNextSelectionId(assigned, pending);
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
            assigned: of(assigned),
            pending: of(pending),
            counts: of(counts),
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
        next: ({ assigned, pending, counts, nextId, details }) => {
          this.assigned = assigned ?? [];
          this.pending = pending ?? [];
          this.counts = counts ?? this.counts;
          this.applySelectionState(nextId, details);
          this.cdr.markForCheck();
        },
        error: (failure: { source: 'assigned' | 'pending'; error: unknown }) => {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(
            failure.error,
            failure.source === 'pending' ? this.t('pendingError') : this.t('assignedError')
          );
          this.cdr.markForCheck();
        }
      });
  }

  get currentList() {
    return this.activeTab === 'pending' ? this.pending : this.assigned;
  }

  setActiveTab(tab: 'assigned' | 'pending') {
    if (this.activeTab === tab) {
      return;
    }

    this.activeTab = tab;
    this.syncSelectionToCurrentList();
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

  verifySelected() {
    const application = this.selectedCertificate?.application;
    if (!application) {
      return;
    }

    if (!this.remarks.trim()) {
      this.messageTone = 'error';
      this.message = this.t('verificationRequired');
      this.feedback.warning('Please fill all required fields');
      return;
    }

    this.actionLoading = true;
    this.certificateService.verifyCertificate(application.id, this.session.userId, this.remarks.trim()).pipe(
      finalize(() => {
        this.actionLoading = false;
        this.cdr.markForCheck();
      })
    ).subscribe({
      next: (response) => {
        this.messageTone = 'success';
        this.message = this.apiMessage.getSuccessMessage(response, this.t('verifySuccess'));
        this.feedback.success(this.message || 'Application verified and forwarded');
        this.applyLocalStatusUpdate('VERIFIED', {
          verifiedAt: new Date().toISOString(),
          verificationRemarks: this.remarks.trim()
        });
        this.remarks = '';
        this.loadData(true);
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('verifyError'));
        this.feedback.error(this.message);
      }
    });
  }

  getStatusClass(status: string) {
    return this.workflow.getStatusClass(status);
  }

  formatStatus(status: string) {
    const statusMap: Record<string, keyof typeof OFFICER_CERTIFICATE_TEXT> = {
      PENDING: 'pending',
      VERIFIED: 'verified',
      REJECTED: 'rejected',
      APPROVED: 'verified'
    };
    if (status === 'ISSUED') {
      return 'Issued';
    }
    const key = statusMap[status];
    return key ? this.t(key) : status.replace(/_/g, ' ');
  }

  formatCertificateType(type: string) {
    const typeMap: Record<string, { en: string; ta: string; hi: string }> = {
      BIRTH: { en: 'Birth', ta: 'பிறப்பு', hi: 'जन्म' },
      INCOME: { en: 'Income', ta: 'வருமானம்', hi: 'आय' },
      COMMUNITY: { en: 'Community', ta: 'சமூகம்', hi: 'समुदाय' }
    };
    const localized = typeMap[type];
    return localized ? localized[this.language.currentLanguage] : type;
  }

  isSelected(id: number) {
    return this.selectedRowId === id;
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

  get assignedOfficerName() {
    return this.resolveUserName(this.selectedCertificate?.application?.assignedOfficerId);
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

  resolveUserName(userId?: number | string | null) {
    return this.userDirectory.getDisplayName(userId, this.directoryUsers);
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

  t(key: keyof typeof OFFICER_CERTIFICATE_TEXT) {
    return OFFICER_CERTIFICATE_TEXT[key][this.language.currentLanguage] ?? OFFICER_CERTIFICATE_TEXT[key].en;
  }

  private getFileName(document: CertificateDocument) {
    const source = document.fileUrl || document.downloadUrl || document.documentType;
    const normalized = source.replace(/\\/g, '/');
    const fileName = normalized.split('/').pop();
    return fileName && fileName.trim().length ? fileName : `${document.documentType}.file`;
  }

  private loadDirectoryUsers() {
    this.userDirectory.getUsers().subscribe({
      next: (users) => {
        this.directoryUsers = users ?? [];
      }
    });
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
    return this.assigned.length > 0 || this.pending.length > 0;
  }

  private getNextSelectionId(assigned: any[], pending: any[]) {
    const currentList = this.activeTab === 'pending' ? pending : assigned;
    return currentList.find((item) => item.id === this.selectedApplicationId)?.id ?? currentList[0]?.id ?? null;
  }

  private syncSelectionToCurrentList() {
    const nextId = this.getNextSelectionId(this.assigned, this.pending);
    if (!nextId) {
      this.clearSelection();
      this.cdr.markForCheck();
      return;
    }

    if (this.selectedApplicationId === nextId && this.selectedCertificate) {
      this.selectedId = nextId;
      this.selectedRowId = nextId;
      this.cdr.markForCheck();
      return;
    }

    this.selectCertificate(nextId);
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
        this.remarks = '';
      }
      return;
    }

    if (selectionChanged) {
      this.selectedCertificate = null;
      this.remarks = '';
    }
  }

  private clearSelection() {
    this.selectedCertificate = null;
    this.selectedApplicationId = null;
    this.selectedId = null;
    this.selectedRowId = null;
    this.remarks = '';
  }

  private applyLocalStatusUpdate(status: string, extraFields: Record<string, unknown> = {}) {
    if (!this.selectedCertificate?.application) {
      return;
    }

    this.selectedCertificate = {
      ...this.selectedCertificate,
      application: {
        ...this.selectedCertificate.application,
        ...extraFields,
        status
      }
    };

    this.assigned = this.assigned
      .map((item) => item.id === this.selectedCertificate.application.id ? { ...item, ...extraFields, status } : item)
      .filter((item) => item.status !== 'VERIFIED');

    this.pending = this.pending
      .map((item) => item.id === this.selectedCertificate.application.id ? { ...item, ...extraFields, status } : item)
      .filter((item) => item.status !== 'VERIFIED');
  }
}

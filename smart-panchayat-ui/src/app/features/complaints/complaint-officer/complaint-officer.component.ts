import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { COMPLAINT_STATUS_OPTIONS, Complaint, ComplaintStatus } from '../../../core/models/complaint.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { ManagedUser } from '../../../core/services/auth.service';
import { ComplaintService } from '../../../core/services/complaint.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { UserDirectoryService } from '../../../core/services/user-directory.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

const OFFICER_TEXT = {
  title: { en: 'Officer Complaint Queue', ta: 'அலுவலர் புகார் வரிசை', hi: 'अधिकारी शिकायत कतार' },
  subtitle: {
    en: 'View assigned complaints, inspect evidence, and update work progress with remarks and images.',
    ta: 'ஒதுக்கப்பட்ட புகார்களை பார்க்கவும், ஆதாரங்களை சரிபார்க்கவும், குறிப்புகள் மற்றும் படங்களுடன் பணிநிலையை புதுப்பிக்கவும்.',
    hi: 'असाइन की गई शिकायतें देखें, साक्ष्य जांचें और टिप्पणी व छवि के साथ कार्य प्रगति अपडेट करें।'
  },
  filters: { en: 'Complaint Filters', ta: 'புகார் வடிகட்டிகள்', hi: 'शिकायत फ़िल्टर' },
  selectedComplaint: { en: 'Selected Complaint', ta: 'தேர்ந்தெடுக்கப்பட்ட புகார்', hi: 'चयनित शिकायत' },
  status: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  allStatuses: { en: 'All statuses', ta: 'அனைத்து நிலைகளும்', hi: 'सभी स्थितियां' },
  ward: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  allWards: { en: 'All wards', ta: 'அனைத்து வார்டுகளும்', hi: 'सभी वार्ड' },
  worker: { en: 'Worker', ta: 'பணியாளர்', hi: 'कर्मचारी' },
  assignedWorker: { en: 'Assigned worker', ta: 'ஒதுக்கப்பட்ட பணியாளர்', hi: 'असाइन कर्मचारी' },
  village: { en: 'Village', ta: 'கிராமம்', hi: 'गांव' },
  allVillages: { en: 'All villages', ta: 'அனைத்து கிராமங்களும்', hi: 'सभी गांव' },
  applyFilters: { en: 'Apply Filters', ta: 'வடிகட்டிகளை பயன்படுத்து', hi: 'फ़िल्टर लागू करें' },
  refreshQueue: { en: 'Refresh officer complaint queue', ta: 'அலுவலர் புகார் வரிசையை புதுப்பிக்கவும்', hi: 'अधिकारी शिकायत कतार रीफ़्रेश करें' },
  loading: { en: 'Loading complaints...', ta: 'புகார்கள் ஏற்றப்படுகின்றன...', hi: 'शिकायतें लोड हो रही हैं...' },
  noComplaints: { en: 'No complaints matched the current filters.', ta: 'தற்போதைய வடிகட்டிகளுக்கு பொருந்தும் புகார்கள் இல்லை.', hi: 'मौजूदा फ़िल्टर से मेल खाने वाली कोई शिकायत नहीं मिली।' },
  titleCol: { en: 'Title', ta: 'தலைப்பு', hi: 'शीर्षक' },
  officerCol: { en: 'Officer', ta: 'அலுவலர்', hi: 'अधिकारी' },
  created: { en: 'Created', ta: 'உருவாக்கப்பட்டது', hi: 'बनाया गया' },
  selectComplaintHint: { en: 'Select a complaint to update its worker progress.', ta: 'பணிநிலையை புதுப்பிக்க ஒரு புகாரைத் தேர்ந்தெடுக்கவும்.', hi: 'कर्मचारी प्रगति अपडेट करने के लिए एक शिकायत चुनें।' },
  currentStatus: { en: 'Current Status', ta: 'தற்போதைய நிலை', hi: 'वर्तमान स्थिति' },
  complaintDetails: { en: 'Complaint Details', ta: 'புகார் விவரங்கள்', hi: 'शिकायत विवरण' },
  citizen: { en: 'Citizen', ta: 'குடிமகன்', hi: 'नागरिक' },
  assignedWorkerLabel: { en: 'Assigned worker', ta: 'ஒதுக்கப்பட்ட பணியாளர்', hi: 'असाइन कर्मचारी' },
  category: { en: 'Category', ta: 'வகை', hi: 'श्रेणी' },
  complaintImage: { en: 'Complaint Image', ta: 'புகார் படம்', hi: 'शिकायत चित्र' },
  noImage: { en: 'No complaint image available.', ta: 'புகார் படம் கிடைக்கவில்லை.', hi: 'शिकायत की कोई छवि उपलब्ध नहीं है।' },
  workerProgress: { en: 'Worker Progress', ta: 'பணியாளர் முன்னேற்றம்', hi: 'कर्मचारी प्रगति' },
  newStatus: { en: 'New Status', ta: 'புதிய நிலை', hi: 'नई स्थिति' },
  remarks: { en: 'Remarks', ta: 'குறிப்புகள்', hi: 'टिप्पणियां' },
  statusRemarks: { en: 'Status remarks', ta: 'நிலை குறிப்புகள்', hi: 'स्थिति टिप्पणियां' },
  resolutionImage: { en: 'Resolution image', ta: 'தீர்வு படம்', hi: 'समाधान छवि' },
  selectedFile: { en: 'Selected', ta: 'தேர்ந்தெடுக்கப்பட்டது', hi: 'चयनित' },
  updateComplaint: { en: 'Update Complaint', ta: 'புகாரை புதுப்பிக்கவும்', hi: 'शिकायत अपडेट करें' },
  workerUpdateHint: {
    en: 'Worker updates are available only for assigned or active complaint jobs.',
    ta: 'ஒதுக்கப்பட்ட அல்லது செயலிலுள்ள புகார்களுக்கு மட்டுமே பணியாளர் புதுப்பிப்புகள் கிடைக்கும்.',
    hi: 'कर्मचारी अपडेट केवल असाइन या सक्रिय शिकायतों के लिए उपलब्ध हैं।'
  },
  assignmentHandled: {
    en: 'Assignment is handled by manager or admin roles.',
    ta: 'ஒதுக்கீட்டை மேலாளர் அல்லது நிர்வாகி மட்டுமே செய்ய முடியும்.',
    hi: 'असाइनमेंट केवल प्रबंधक या एडमिन भूमिका द्वारा किया जाता है।'
  },
  onlyAssigned: {
    en: 'Only assigned complaints can be moved to in progress or resolved.',
    ta: 'ஒதுக்கப்பட்ட புகார்களை மட்டுமே செயல்பாட்டில் அல்லது தீர்க்கப்பட்டது நிலைக்கு மாற்றலாம்.',
    hi: 'केवल असाइन की गई शिकायतों को प्रगति में या समाधान स्थिति में बदला जा सकता है।'
  },
  rejectRemarksRequired: {
    en: 'Remarks are required when rejecting a complaint.',
    ta: 'புகாரை நிராகரிக்க குறிப்புகள் அவசியம்.',
    hi: 'शिकायत अस्वीकार करते समय टिप्पणी आवश्यक है।'
  },
  updateSuccess: {
    en: 'Complaint status updated successfully.',
    ta: 'புகார் நிலை வெற்றிகரமாக புதுப்பிக்கப்பட்டது.',
    hi: 'शिकायत की स्थिति सफलतापूर्वक अपडेट हो गई।'
  },
  updateError: {
    en: 'Unable to update complaint status.',
    ta: 'புகார் நிலையை புதுப்பிக்க முடியவில்லை.',
    hi: 'शिकायत की स्थिति अपडेट नहीं हो सकी।'
  },
  loadError: {
    en: 'Unable to load complaints for the officer queue.',
    ta: 'அலுவலர் வரிசைக்கான புகார்களை ஏற்ற முடியவில்லை.',
    hi: 'अधिकारी कतार के लिए शिकायतें लोड नहीं हो सकीं।'
  },
  wardFallback: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  villageFallback: { en: 'Village', ta: 'கிராமம்', hi: 'गांव' }
  , overdueFlag: { en: 'Overdue', ta: 'காலாவதி கடந்தது', hi: 'समय सीमा पार' },
  duplicateFlag: { en: 'Possible Duplicate', ta: 'சாத்தியமான நகல்', hi: 'संभावित डुप्लिकेट' }
  , quickFilters: { en: 'Quick Filters', ta: 'விரைவு வடிகட்டிகள்', hi: 'त्वरित फ़िल्टर' },
  onlyOverdue: { en: 'Show only overdue', ta: 'காலாவதி கடந்தவற்றை மட்டுமே காட்டு', hi: 'केवल ओवरड्यू दिखाएं' },
  onlyDuplicates: { en: 'Show only duplicates', ta: 'நகல் சாத்தியம் உள்ளவற்றை மட்டுமே காட்டு', hi: 'केवल डुप्लिकेट दिखाएं' }
} as const;

@Component({
  selector: 'app-complaint-officer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderComponent],
  templateUrl: './complaint-officer.component.html',
  styleUrl: './complaint-officer.component.css'
})
export class ComplaintOfficerComponent implements OnInit {
  complaints: Complaint[] = [];
  loading = false;
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedComplaint: Complaint | null = null;
  complaintImageUrl = '';
  selectedStatusImageName = '';
  selectedStatus: ComplaintStatus | '' = '';
  wardFilter = '';
  officerFilter = '';
  villageFilter = '';
  showOnlyOverdue = false;
  showOnlyDuplicates = false;
  assignOfficerId = '';
  assignRemarks = '';
  statusUpdate: ComplaintStatus = 'IN_PROGRESS';
  statusRemarks = '';
  statusImage: File | null = null;
  actionLoading = false;
  feedback = '';
  feedbackTone: 'info' | 'success' | 'error' = 'info';
  directoryUsers: ManagedUser[] = [];
  readonly statuses = COMPLAINT_STATUS_OPTIONS;
  readonly workerStatusOptions: ComplaintStatus[] = ['IN_PROGRESS', 'RESOLVED'];
  private objectUrl: string | null = null;

  constructor(
    private complaintService: ComplaintService,
    private session: SessionService,
    private apiMessage: ApiMessageService,
    private userDirectory: UserDirectoryService,
    public language: LanguageService,
    private readonly feedbackUi: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadDirectoryUsers();
    this.loadComplaints();
  }

  ngOnDestroy() {
    this.revokeObjectUrl();
  }

  loadComplaints() {
    this.loading = true;
    this.feedback = '';

    const filters = {
      status: this.selectedStatus,
      wardId: this.toNumber(this.wardFilter) ?? undefined,
      officerId: this.session.userId,
      villageId: this.toNumber(this.villageFilter) ?? undefined
    };

    this.complaintService.loadForManagement(filters).subscribe({
      next: (complaints) => {
        this.complaints = this.applyQuickFilters(complaints).sort((left, right) => this.compareComplaintPriority(left, right));
        this.selectedComplaint =
          this.selectedComplaint && complaints.some((item) => item.id === this.selectedComplaint?.id)
            ? complaints.find((item) => item.id === this.selectedComplaint?.id) ?? null
            : complaints[0] ?? null;
        this.selectedId = this.selectedComplaint?.id ?? null;
        this.selectedRowId = this.selectedComplaint?.id ?? null;
        if (this.selectedComplaint) {
          this.loadComplaintImage(this.selectedComplaint);
        } else {
          this.clearComplaintImage();
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.feedbackTone = 'error';
        this.feedback = this.apiMessage.getErrorMessage(error, this.t('loadError'));
      }
    });
  }

  selectComplaint(complaint: Complaint) {
    this.selectedId = complaint.id;
    this.selectedRowId = complaint.id;
    this.selectedComplaint = complaint;
    this.assignOfficerId = complaint.assignedOfficerId ? String(complaint.assignedOfficerId) : '';
    this.statusUpdate = complaint.status === 'RESOLVED' ? 'RESOLVED' : 'IN_PROGRESS';
    this.statusRemarks = '';
    this.statusImage = null;
    this.selectedStatusImageName = '';
    this.loadComplaintImage(complaint);
  }

  selectRow(row: Complaint, index?: number) {
    this.selectedRowId = row?.id ?? index ?? null;
    this.selectComplaint(row);
  }

  getRowId(row: Complaint, index: number) {
    return row?.id ?? index;
  }

  assignComplaint() {
    this.feedbackTone = 'error';
    this.feedback = this.t('assignmentHandled');
  }

  onStatusImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.statusImage = input.files?.[0] ?? null;
    this.selectedStatusImageName = this.statusImage?.name ?? '';
  }

  updateStatus() {
    if (!this.selectedComplaint) {
      return;
    }

    if (!this.canUpdateStatus(this.selectedComplaint)) {
      this.feedbackTone = 'error';
      this.feedback = this.t('onlyAssigned');
      return;
    }

    if (this.statusUpdate === 'REJECTED' && !this.statusRemarks.trim()) {
      this.feedbackTone = 'error';
      this.feedback = this.t('rejectRemarksRequired');
      return;
    }

    this.actionLoading = true;
    this.complaintService
      .updateStatus(
        this.selectedComplaint.id,
        {
          status: this.statusUpdate,
          changedBy: this.session.userId,
          remarks: this.statusRemarks.trim() || undefined
        },
        this.statusImage
      )
      .pipe(finalize(() => {
        this.actionLoading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (response) => {
          this.feedbackTone = 'success';
          this.feedback = this.apiMessage.getSuccessMessage(response, this.t('updateSuccess'));
          this.feedbackUi.success('Complaint status updated');
          this.applyLocalComplaintUpdate({
            status: this.statusUpdate,
            updatedAt: new Date().toISOString(),
            resolvedAt: this.statusUpdate === 'RESOLVED' ? new Date().toISOString() : this.selectedComplaint?.resolvedAt
          });
          this.loadComplaints();
        },
        error: (error) => {
          this.feedbackTone = 'error';
          this.feedback = this.apiMessage.getErrorMessage(error, this.t('updateError'));
          this.feedbackUi.error(this.feedback);
        }
      });
  }

  getStatusClass(status: string) {
    return this.workflow.getStatusClass(status);
  }

  formatStatus(status: string) {
    const statusMap: Record<string, { en: string; ta: string; hi: string }> = {
      RAISED: { en: 'Raised', ta: 'சமர்ப்பிக்கப்பட்டது', hi: 'दर्ज' },
      VERIFIED: { en: 'Verified', ta: 'சரிபார்க்கப்பட்டது', hi: 'सत्यापित' },
      ASSIGNED: { en: 'Assigned', ta: 'ஒதுக்கப்பட்டது', hi: 'असाइन' },
      IN_PROGRESS: { en: 'In Progress', ta: 'முன்னேற்றத்தில்', hi: 'प्रगति में' },
      RESOLVED: { en: 'Resolved', ta: 'தீர்க்கப்பட்டது', hi: 'समाधान हुआ' },
      REJECTED: { en: 'Rejected', ta: 'நிராகரிக்கப்பட்டது', hi: 'अस्वीकृत' },
      CLOSED: { en: 'Closed', ta: 'மூடப்பட்டது', hi: 'बंद' },
      ESCALATED: { en: 'Escalated', ta: 'மேல்நிலைக்கு மாற்றப்பட்டது', hi: 'एस्केलेटेड' },
      SLA_BREACHED: { en: 'SLA Breached', ta: 'SLA மீறப்பட்டது', hi: 'एसएलए उल्लंघन' }
    };
    const localized = statusMap[status];
    return localized ? localized[this.language.currentLanguage] : status.replace(/_/g, ' ');
  }

  formatDate(value?: string | null) {
    if (!value) {
      return '-';
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '-' : parsed.toLocaleString();
  }

  isOverdueComplaint(complaint: Complaint) {
    if (!complaint?.slaDeadline || this.isClosedStatus(complaint.status)) {
      return false;
    }

    return new Date(complaint.slaDeadline).getTime() < Date.now();
  }

  isDuplicateComplaint(complaint: Complaint) {
    return !!complaint?.duplicate;
  }

  get currentOfficerId() {
    return this.session.userId;
  }

  get currentOfficerName() {
    return this.session.userLabel;
  }

  get selectedWorkerName() {
    return this.resolveUserName(this.selectedComplaint?.assignedOfficerId);
  }

  get selectedCitizenName() {
    return this.resolveUserName(this.selectedComplaint?.citizenId);
  }

  get selectedComplaintTitle() {
    return this.selectedComplaint?.title || '';
  }

  get selectedTimeline() {
    return this.selectedComplaint
      ? this.workflow.getTimeline(
          this.workflow.normalizeStatus(this.selectedComplaint.status),
          this.workflow.getTimelineDatesForComplaint(this.selectedComplaint)
        )
      : [];
  }

  get wardOptions() {
    return this.buildLocationOptions('ward');
  }

  get villageOptions() {
    return this.buildLocationOptions('village');
  }

  private toNumber(value: string) {
    const trimmed = value?.trim();
    if (!trimmed) {
      return null;
    }

    const numericValue = Number(trimmed);
    return Number.isFinite(numericValue) ? numericValue : null;
  }

  canUpdateStatus(complaint: Complaint | null) {
    return !!complaint && ['ASSIGNED', 'IN_PROGRESS', 'ESCALATED'].includes(complaint.status);
  }

  resolveUserName(userId?: number | null) {
    return this.userDirectory.getDisplayName(userId, this.directoryUsers);
  }

  private loadComplaintImage(complaint: Complaint) {
    const imageUrl = complaint.resolutionImageUrl || complaint.imageUrl;
    if (!imageUrl) {
      this.clearComplaintImage();
      return;
    }

    this.complaintService.getProtectedImage(imageUrl).subscribe({
      next: (blob) => {
        this.revokeObjectUrl();
        this.objectUrl = URL.createObjectURL(blob);
        this.complaintImageUrl = this.objectUrl;
      },
      error: () => {
        this.complaintImageUrl = this.complaintService.resolveImageUrl(imageUrl);
      }
    });
  }

  private clearComplaintImage() {
    this.revokeObjectUrl();
    this.complaintImageUrl = '';
  }

  private buildLocationOptions(type: 'ward' | 'village') {
    const entries = new Map<number, string>();

    for (const complaint of this.complaints) {
      const id = type === 'ward' ? complaint.wardId : complaint.villageId;
      const name = type === 'ward' ? complaint.wardName : complaint.villageName;

      if (id != null) {
        const fallback = type === 'ward' ? this.t('wardFallback') : this.t('villageFallback');
        entries.set(id, name?.trim() || `${fallback} ${id}`);
      }
    }

    return Array.from(entries.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((left, right) => left.label.localeCompare(right.label));
  }

  t(key: keyof typeof OFFICER_TEXT) {
    return OFFICER_TEXT[key][this.language.currentLanguage] ?? OFFICER_TEXT[key].en;
  }

  private compareComplaintPriority(left: Complaint, right: Complaint) {
    const overdueDelta = Number(this.isOverdueComplaint(right)) - Number(this.isOverdueComplaint(left));
    if (overdueDelta !== 0) {
      return overdueDelta;
    }

    const duplicateDelta = Number(this.isDuplicateComplaint(right)) - Number(this.isDuplicateComplaint(left));
    if (duplicateDelta !== 0) {
      return duplicateDelta;
    }

    const leftTime = new Date(left.createdAt || 0).getTime();
    const rightTime = new Date(right.createdAt || 0).getTime();
    return rightTime - leftTime;
  }

  private applyQuickFilters(complaints: Complaint[]) {
    return complaints.filter((complaint) => {
      if (this.showOnlyOverdue && !this.isOverdueComplaint(complaint)) {
        return false;
      }

      if (this.showOnlyDuplicates && !this.isDuplicateComplaint(complaint)) {
        return false;
      }

      return true;
    });
  }

  private isClosedStatus(status?: string | null) {
    return ['RESOLVED', 'CLOSED', 'REJECTED'].includes(status || '');
  }

  private revokeObjectUrl() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private loadDirectoryUsers() {
    this.userDirectory.getUsers().subscribe({
      next: (users) => {
        this.directoryUsers = users ?? [];
      }
    });
  }

  private applyLocalComplaintUpdate(changes: Partial<Complaint>) {
    if (!this.selectedComplaint) {
      return;
    }

    this.selectedComplaint = {
      ...this.selectedComplaint,
      ...changes
    };

    this.complaints = this.complaints.map((complaint) =>
      complaint.id === this.selectedComplaint?.id ? { ...complaint, ...changes } : complaint
    );
  }
}


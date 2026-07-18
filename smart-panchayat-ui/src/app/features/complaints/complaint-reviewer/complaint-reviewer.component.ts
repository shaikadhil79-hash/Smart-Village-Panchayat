import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, interval } from 'rxjs';
import { COMPLAINT_STATUS_OPTIONS, Complaint, ComplaintStatus } from '../../../core/models/complaint.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { ManagedUser } from '../../../core/services/auth.service';
import { ComplaintService } from '../../../core/services/complaint.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { UserDirectoryService } from '../../../core/services/user-directory.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../../certificates/certificate-refresh.constants';

const REVIEWER_TEXT = {
  title: { en: 'Reviewer Complaint Queue', ta: 'மதிப்பாய்வாளர் புகார் வரிசை', hi: 'समीक्षक शिकायत कतार' },
  subtitle: {
    en: 'Review raised complaints, assign work to field staff, and close verified resolutions.',
    ta: 'சமர்ப்பிக்கப்பட்ட புகார்களை மதிப்பாய்வு செய்யவும், புல பணியாளர்களுக்கு ஒதுக்கவும், சரிபார்க்கப்பட்ட தீர்வுகளை முடிக்கவும்.',
    hi: 'दर्ज शिकायतों की समीक्षा करें, फील्ड कर्मचारियों को कार्य सौंपें और सत्यापित समाधानों को बंद करें।'
  },
  filters: { en: 'Complaint Filters', ta: 'புகார் வடிகட்டிகள்', hi: 'शिकायत फ़िल्टर' },
  controls: { en: 'Reviewer Controls', ta: 'மதிப்பாய்வாளர் கட்டுப்பாடுகள்', hi: 'समीक्षक नियंत्रण' },
  status: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  allStatuses: { en: 'All statuses', ta: 'அனைத்து நிலைகளும்', hi: 'सभी स्थितियां' },
  ward: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  allWards: { en: 'All wards', ta: 'அனைத்து வார்டுகளும்', hi: 'सभी वार्ड' },
  worker: { en: 'Worker', ta: 'பணியாளர்', hi: 'कर्मचारी' },
  allWorkers: { en: 'All workers', ta: 'அனைத்து பணியாளர்கள்', hi: 'सभी कर्मचारी' },
  village: { en: 'Village', ta: 'கிராமம்', hi: 'गांव' },
  allVillages: { en: 'All villages', ta: 'அனைத்து கிராமங்களும்', hi: 'सभी गांव' },
  applyFilters: { en: 'Apply Filters', ta: 'வடிகட்டிகளை பயன்படுத்து', hi: 'फ़िल्टर लागू करें' },
  refreshQueue: { en: 'Refresh reviewer complaint queue', ta: 'மதிப்பாய்வாளர் புகார் வரிசையை புதுப்பிக்கவும்', hi: 'समीक्षक शिकायत कतार रीफ़्रेश करें' },
  refreshFilters: { en: 'Refresh complaint filters', ta: 'புகார் வடிகட்டிகளை புதுப்பிக்கவும்', hi: 'शिकायत फ़िल्टर रीफ़्रेश करें' },
  refreshSelected: { en: 'Refresh selected complaint', ta: 'தேர்ந்தெடுக்கப்பட்ட புகாரை புதுப்பிக்கவும்', hi: 'चयनित शिकायत रीफ़्रेश करें' },
  loading: { en: 'Loading complaints...', ta: 'புகார்கள் ஏற்றப்படுகின்றன...', hi: 'शिकायतें लोड हो रही हैं...' },
  noComplaints: { en: 'No complaints matched the current filters.', ta: 'தற்போதைய வடிகட்டிகளுக்கு பொருந்தும் புகார்கள் இல்லை.', hi: 'मौजूदा फ़िल्टर से मेल खाने वाली कोई शिकायत नहीं मिली।' },
  titleCol: { en: 'Title', ta: 'தலைப்பு', hi: 'शीर्षक' },
  selectHint: { en: 'Select a complaint to review, assign, or close.', ta: 'மதிப்பாய்வு செய்ய, ஒதுக்க அல்லது முடிக்க ஒரு புகாரைத் தேர்ந்தெடுக்கவும்.', hi: 'समीक्षा, असाइन या बंद करने के लिए एक शिकायत चुनें।' },
  currentState: { en: 'Current State', ta: 'தற்போதைய நிலை', hi: 'वर्तमान स्थिति' },
  citizen: { en: 'Citizen', ta: 'குடிமகன்', hi: 'नागरिक' },
  assignedWorker: { en: 'Assigned worker', ta: 'ஒதுக்கப்பட்ட பணியாளர்', hi: 'असाइन कर्मचारी' },
  created: { en: 'Created', ta: 'உருவாக்கப்பட்டது', hi: 'बनाया गया' },
  assignComplaint: { en: 'Assign Complaint', ta: 'புகாரை ஒதுக்கவும்', hi: 'शिकायत असाइन करें' },
  selectWorker: { en: 'Select worker', ta: 'பணியாளரைத் தேர்ந்தெடுக்கவும்', hi: 'कर्मचारी चुनें' },
  remarks: { en: 'Remarks', ta: 'குறிப்புகள்', hi: 'टिप्पणियां' },
  assignmentRemarks: { en: 'Assignment remarks', ta: 'ஒதுக்கீட்டு குறிப்புகள்', hi: 'असाइनमेंट टिप्पणियां' },
  assignWorker: { en: 'Assign Worker', ta: 'பணியாளரை ஒதுக்கவும்', hi: 'कर्मचारी असाइन करें' },
  reviewOrClose: { en: 'Review Or Close', ta: 'மதிப்பாய்வு அல்லது முடித்தல்', hi: 'समीक्षा या बंद करें' },
  newStatus: { en: 'New Status', ta: 'புதிய நிலை', hi: 'नई स्थिति' },
  statusRemarks: { en: 'Status remarks', ta: 'நிலை குறிப்புகள்', hi: 'स्थिति टिप्पणियां' },
  resolutionImage: { en: 'Resolution image', ta: 'தீர்வு படம்', hi: 'समाधान छवि' },
  updateComplaint: { en: 'Update Complaint', ta: 'புகாரை புதுப்பிக்கவும்', hi: 'शिकायत अपडेट करें' },
  assignSelectError: { en: 'Select a worker before assigning the complaint.', ta: 'புகாரை ஒதுக்கும் முன் ஒரு பணியாளரைத் தேர்ந்தெடுக்கவும்.', hi: 'शिकायत असाइन करने से पहले एक कर्मचारी चुनें।' },
  assignSuccess: { en: 'Complaint assigned successfully.', ta: 'புகார் வெற்றிகரமாக ஒதுக்கப்பட்டது.', hi: 'शिकायत सफलतापूर्वक असाइन की गई।' },
  assignError: { en: 'Unable to assign the complaint.', ta: 'புகாரை ஒதுக்க முடியவில்லை.', hi: 'शिकायत असाइन नहीं की जा सकी।' },
  cannotUpdate: { en: 'This complaint cannot be changed from the reviewer screen right now.', ta: 'இந்த புகாரை தற்போது மதிப்பாய்வாளர் திரையிலிருந்து மாற்ற முடியாது.', hi: 'इस शिकायत को अभी समीक्षक स्क्रीन से बदला नहीं जा सकता।' },
  rejectRemarksRequired: { en: 'Remarks are required when rejecting a complaint.', ta: 'புகாரை நிராகரிக்க குறிப்புகள் அவசியம்.', hi: 'शिकायत अस्वीकार करते समय टिप्पणी आवश्यक है।' },
  updateSuccess: { en: 'Complaint status updated successfully.', ta: 'புகார் நிலை வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', hi: 'शिकायत की स्थिति सफलतापूर्वक अपडेट हो गई।' },
  updateError: { en: 'Unable to update complaint status.', ta: 'புகார் நிலையை புதுப்பிக்க முடியவில்லை.', hi: 'शिकायत की स्थिति अपडेट नहीं हो सकी।' },
  refreshSelectedError: { en: 'Unable to refresh the selected complaint.', ta: 'தேர்ந்தெடுக்கப்பட்ட புகாரை புதுப்பிக்க முடியவில்லை.', hi: 'चयनित शिकायत रीफ़्रेश नहीं हो सकी।' },
  loadError: { en: 'Unable to load complaints for reviewer workflow.', ta: 'மதிப்பாய்வாளர் பணிச்சுற்றுக்கான புகார்களை ஏற்ற முடியவில்லை.', hi: 'समीक्षक कार्यप्रवाह के लिए शिकायतें लोड नहीं हो सकीं।' },
  wardFallback: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  villageFallback: { en: 'Village', ta: 'கிராமம்', hi: 'गांव' }
  , overdueFlag: { en: 'Overdue', ta: 'காலாவதி கடந்தது', hi: 'समय सीमा पार' },
  duplicateFlag: { en: 'Possible Duplicate', ta: 'சாத்தியமான நகல்', hi: 'संभावित डुप्लिकेट' }
  , quickFilters: { en: 'Quick Filters', ta: 'விரைவு வடிகட்டிகள்', hi: 'त्वरित फ़िल्टर' },
  onlyOverdue: { en: 'Show only overdue', ta: 'காலாவதி கடந்தவற்றை மட்டுமே காட்டு', hi: 'केवल ओवरड्यू दिखाएं' },
  onlyDuplicates: { en: 'Show only duplicates', ta: 'நகல் சாத்தியம் உள்ளவற்றை மட்டுமே காட்டு', hi: 'केवल डुप्लिकेट दिखाएं' }
} as const;

@Component({
  selector: 'app-complaint-reviewer',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './complaint-reviewer.component.html',
  styleUrl: './complaint-reviewer.component.css'
})
export class ComplaintReviewerComponent implements OnInit {
  complaints: Complaint[] = [];
  loading = false;
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedComplaint: Complaint | null = null;
  selectedStatus: ComplaintStatus | '' = '';
  wardFilter = '';
  officerFilter = '';
  villageFilter = '';
  showOnlyOverdue = false;
  showOnlyDuplicates = false;
  assignOfficerId = '';
  assignRemarks = '';
  statusUpdate: ComplaintStatus = 'VERIFIED';
  statusRemarks = '';
  statusImage: File | null = null;
  actionLoading = false;
  feedback = '';
  feedbackTone: 'info' | 'success' | 'error' = 'info';
  directoryUsers: ManagedUser[] = [];
  readonly statuses = COMPLAINT_STATUS_OPTIONS;
  readonly workerRoles = ['WORKER', 'SERVICE', 'COLLECTOR', 'STAFF', 'VOLUNTEER', 'OFFICER'];

  get isManagerRole() {
    return this.session.rawRole === 'MANAGER';
  }

  constructor(
    private complaintService: ComplaintService,
    private session: SessionService,
    private apiMessage: ApiMessageService,
    private userDirectory: UserDirectoryService,
    public language: LanguageService,
    private readonly feedbackUi: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.loadDirectoryUsers();
    this.loadComplaints();
    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadComplaints());
  }

  refreshReviewerQueue() {
    this.loadComplaints();
  }

  refreshSelectedComplaint() {
    if (!this.selectedComplaint) {
      this.loadComplaints();
      return;
    }

    this.loading = true;
    this.complaintService.getById(this.selectedComplaint.id).subscribe({
      next: (complaint) => {
        this.selectedComplaint = complaint;
        this.prepareSelection(complaint);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.feedbackTone = 'error';
        this.feedback = this.apiMessage.getErrorMessage(error, this.t('refreshSelectedError'));
      }
    });
  }

  loadComplaints() {
    this.loading = true;
    this.feedback = '';

    this.complaintService
      .loadForManagement({
        status: this.selectedStatus,
        wardId: this.toNumber(this.wardFilter) ?? undefined,
        officerId: this.toNumber(this.officerFilter) ?? undefined,
        villageId: this.toNumber(this.villageFilter) ?? undefined
      })
      .subscribe({
        next: (complaints) => {
          this.complaints = this.applyQuickFilters(complaints).sort((left, right) => this.compareComplaintPriority(left, right));
        this.selectedComplaint =
          this.selectedComplaint && complaints.some((item) => item.id === this.selectedComplaint?.id)
            ? complaints.find((item) => item.id === this.selectedComplaint?.id) ?? null
            : complaints[0] ?? null;
          this.selectedId = this.selectedComplaint?.id ?? null;
          this.selectedRowId = this.selectedComplaint?.id ?? null;
          if (this.selectedComplaint) {
            this.prepareSelection(this.selectedComplaint);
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
    this.prepareSelection(complaint);
  }

  selectRow(row: Complaint, index?: number) {
    this.selectedRowId = row?.id ?? index ?? null;
    this.selectComplaint(row);
  }

  getRowId(row: Complaint, index: number) {
    return row?.id ?? index;
  }

  assignComplaint() {
    this.feedbackUi.warning('Assignment is not part of the current workflow.');
  }

  onStatusImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.statusImage = input.files?.[0] ?? null;
  }

  updateStatus() {
    if (!this.selectedComplaint) {
      return;
    }

    if (!this.canUpdateStatus(this.selectedComplaint)) {
      this.feedbackTone = 'error';
      this.feedback = this.t('cannotUpdate');
      return;
    }

    if (this.statusUpdate === 'REJECTED') {
      this.feedbackUi.promptRejectionReason('Reject Complaint', 'Provide a rejection reason').subscribe((reason) => {
        if (!reason) {
          return;
        }
        this.executeStatusUpdate(reason);
      });
      return;
    }

    this.executeStatusUpdate(this.statusRemarks.trim() || undefined);
  }

  private executeStatusUpdate(remarks?: string) {
    if (!this.selectedComplaint) {
      return;
    }

    this.actionLoading = true;
    this.complaintService
      .updateStatus(
        this.selectedComplaint.id,
        {
          status: this.statusUpdate,
          changedBy: this.session.userId,
          remarks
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
            updatedAt: new Date().toISOString()
          });
          this.loadComplaints();
        },
        error: (error) => {
          this.feedbackTone = 'error';
          this.feedback = this.apiMessage.getErrorMessage(error, this.t('updateError'));
          this.feedbackUi.error(this.feedback, 'Update failed');
        }
      });
  }

  canAssignComplaint(complaint: Complaint | null) {
    return false;
  }

  canUpdateStatus(complaint: Complaint | null) {
    return this.currentReviewerStatusOptions.length > 0;
  }

  get currentReviewerStatusOptions(): ComplaintStatus[] {
    if (!this.selectedComplaint) {
      return [];
    }

    const normalizedStatus = this.workflow.normalizeStatus(this.selectedComplaint.status);
    return this.workflow
      .getAllowedActions(this.session.rawRole, normalizedStatus, 'complaint')
      .map((action) => action.toStatus as ComplaintStatus);
  }

  getStatusClass(status: string) {
    return this.workflow.getStatusClass(status);
  }

  formatStatus(status: string) {
    return this.workflow.toLabel(status);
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

  private prepareSelection(complaint: Complaint) {
    this.assignOfficerId = complaint.assignedOfficerId ? String(complaint.assignedOfficerId) : '';
    this.statusUpdate = this.isManagerControlledBreachedComplaint(complaint)
      ? 'VERIFIED'
      : complaint.status === 'RESOLVED'
        ? 'CLOSED'
        : 'VERIFIED';
    this.statusRemarks = '';
    this.assignRemarks = '';
    this.statusImage = null;
  }

  private toNumber(value: string) {
    const trimmed = value?.trim();
    if (!trimmed) {
      return null;
    }

    const numericValue = Number(trimmed);
    return Number.isFinite(numericValue) ? numericValue : null;
  }

  get workerOptions() {
    return this.userDirectory.filterUsersByRoles(this.directoryUsers, this.workerRoles);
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

  resolveUserName(userId?: number | null) {
    return this.userDirectory.getDisplayName(userId, this.directoryUsers);
  }

  private loadDirectoryUsers() {
    this.userDirectory.getUsers().subscribe({
      next: (users) => {
        this.directoryUsers = users ?? [];
      }
    });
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

  private isManagerControlledBreachedComplaint(complaint: Complaint | null) {
    return !!complaint && complaint.status === 'SLA_BREACHED' && this.isManagerRole;
  }

  private isRestrictedBreachedComplaint(complaint: Complaint | null) {
    return !!complaint && complaint.status === 'SLA_BREACHED' && !this.isManagerRole;
  }

  t(key: keyof typeof REVIEWER_TEXT) {
    return REVIEWER_TEXT[key][this.language.currentLanguage] ?? REVIEWER_TEXT[key].en;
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



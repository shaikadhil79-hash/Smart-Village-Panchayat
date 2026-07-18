import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterModule } from '@angular/router';
import { interval } from 'rxjs';
import { Complaint } from '../../../core/models/complaint.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { ComplaintService } from '../../../core/services/complaint.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { CERTIFICATE_REFRESH_INTERVAL_MS } from '../../certificates/certificate-refresh.constants';

const COMPLAINT_LIST_TEXT = {
  title: { en: 'Citizen Complaints', ta: 'குடிமக்கள் புகார்கள்', hi: 'नागरिक शिकायतें' },
  subtitle: {
    en: 'Track your raised, active, and closed complaints in one place.',
    ta: 'உங்கள் சமர்ப்பிக்கப்பட்ட, செயலிலுள்ள மற்றும் முடிக்கப்பட்ட புகார்களை ஒரே இடத்தில் கண்காணிக்கவும்.',
    hi: 'अपनी दर्ज, सक्रिय और बंद शिकायतों को एक ही जगह ट्रैक करें।'
  },
  newComplaint: { en: 'New Complaint', ta: 'புதிய புகார்', hi: 'नई शिकायत' },
  raisedByYou: { en: 'Raised By You', ta: 'நீங்கள் சமர்ப்பித்தவை', hi: 'आपके द्वारा दर्ज' },
  raisedByYouCopy: {
    en: 'Fresh complaints you created that are still waiting for review.',
    ta: 'நீங்கள் உருவாக்கிய இன்னும் பரிசீலனைக்கு காத்திருக்கும் புதிய புகார்கள்.',
    hi: 'आपकी नई शिकायतें जो अभी समीक्षा की प्रतीक्षा में हैं।'
  },
  activeComplaints: { en: 'Active Complaints', ta: 'செயலில் உள்ள புகார்கள்', hi: 'सक्रिय शिकायतें' },
  activeComplaintsCopy: {
    en: 'Your unresolved complaints already in verification or work progress.',
    ta: 'சரிபார்ப்பு அல்லது பணிநிலையிலுள்ள, இன்னும் தீர்க்கப்படாத உங்கள் புகார்கள்.',
    hi: 'आपकी लंबित शिकायतें जो सत्यापन या कार्य प्रगति में हैं।'
  },
  closedComplaints: { en: 'Closed Complaints', ta: 'மூடப்பட்ட புகார்கள்', hi: 'बंद शिकायतें' },
  closedComplaintsCopy: {
    en: 'Closed complaints stay visible here until you remove them from your list.',
    ta: 'நீங்கள் பட்டியலில் இருந்து நீக்கும் வரை மூடப்பட்ட புகார்கள் இங்கே காணப்படும்.',
    hi: 'बंद शिकायतें आपकी सूची से हटाने तक यहां दिखती रहेंगी।'
  },
  loading: { en: 'Loading your complaints...', ta: 'உங்கள் புகார்கள் ஏற்றப்படுகிறது...', hi: 'आपकी शिकायतें लोड हो रही हैं...' },
  noRaised: { en: 'No newly raised complaints found for your account.', ta: 'உங்கள் கணக்கிற்கு புதியதாக சமர்ப்பிக்கப்பட்ட புகார்கள் இல்லை.', hi: 'आपके खाते में नई दर्ज शिकायतें नहीं मिलीं।' },
  noActive: { en: 'No active unresolved complaints found for your account.', ta: 'உங்கள் கணக்கில் செயலில் உள்ள தீர்க்கப்படாத புகார்கள் இல்லை.', hi: 'आपके खाते में सक्रिय लंबित शिकायतें नहीं मिलीं।' },
  noClosed: { en: 'No closed complaints are waiting in your list.', ta: 'உங்கள் பட்டியலில் மூடப்பட்ட புகார்கள் எதுவும் காத்திருக்கவில்லை.', hi: 'आपकी सूची में कोई बंद शिकायतें प्रतीक्षा में नहीं हैं।' },
  titleCol: { en: 'Title', ta: 'தலைப்பு', hi: 'शीर्षक' },
  categoryCol: { en: 'Category', ta: 'வகை', hi: 'श्रेणी' },
  statusCol: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  wardCol: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  createdCol: { en: 'Created', ta: 'உருவாக்கப்பட்டது', hi: 'बनाई गई' },
  updatedCol: { en: 'Updated', ta: 'புதுப்பிக்கப்பட்டது', hi: 'अपडेट हुआ' },
  closedCol: { en: 'Closed', ta: 'மூடப்பட்டது', hi: 'बंद हुआ' },
  viewDetails: { en: 'View Details', ta: 'விவரங்களை காண்க', hi: 'विवरण देखें' },
  remove: { en: 'Remove', ta: 'நீக்கு', hi: 'हटाएं' },
  confirmRemove: {
    en: 'Remove closed complaint "{title}" from your list?',
    ta: 'மூடப்பட்ட "{title}" புகாரை உங்கள் பட்டியலில் இருந்து நீக்கவா?',
    hi: 'क्या आप बंद शिकायत "{title}" को अपनी सूची से हटाना चाहते हैं?'
  },
  removedSuccess: {
    en: 'Closed complaint removed from your list.',
    ta: 'மூடப்பட்ட புகார் உங்கள் பட்டியலில் இருந்து நீக்கப்பட்டது.',
    hi: 'बंद शिकायत आपकी सूची से हटा दी गई।'
  },
  removeError: {
    en: 'Unable to remove the closed complaint.',
    ta: 'மூடப்பட்ட புகாரை நீக்க முடியவில்லை.',
    hi: 'बंद शिकायत को हटाया नहीं जा सका।'
  },
  loadError: {
    en: 'Unable to load your complaints.',
    ta: 'உங்கள் புகார்களை ஏற்ற முடியவில்லை.',
    hi: 'आपकी शिकायतें लोड नहीं हो सकीं।'
  },
  refreshCitizenComplaints: {
    en: 'Refresh citizen complaints',
    ta: 'குடிமக்கள் புகார்களை புதுப்பிக்கவும்',
    hi: 'नागरिक शिकायतें रीफ्रेश करें'
  },
  refreshRaised: {
    en: 'Refresh raised complaints',
    ta: 'சமர்ப்பித்த புகார்களை புதுப்பிக்கவும்',
    hi: 'दर्ज शिकायतें रीफ्रेश करें'
  },
  refreshActive: {
    en: 'Refresh active complaints',
    ta: 'செயலில் உள்ள புகார்களை புதுப்பிக்கவும்',
    hi: 'सक्रिय शिकायतें रीफ्रेश करें'
  },
  refreshClosed: {
    en: 'Refresh closed complaints',
    ta: 'மூடப்பட்ட புகார்களை புதுப்பிக்கவும்',
    hi: 'बंद शिकायतें रीफ्रेश करें'
  }
} as const;

@Component({
  selector: 'app-complaint-list',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderComponent],
  templateUrl: './complaint-list.component.html',
  styleUrl: './complaint-list.component.css'
})
export class ComplaintListComponent implements OnInit {
  activeComplaints: Complaint[] = [];
  raisedComplaints: Complaint[] = [];
  closedComplaints: Complaint[] = [];
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  loading = false;
  hasLoaded = false;
  feedback = '';
  feedbackTone: 'info' | 'success' | 'error' = 'info';

  constructor(
    private complaintService: ComplaintService,
    private session: SessionService,
    private router: Router,
    private apiMessage: ApiMessageService,
    public language: LanguageService,
    private readonly feedbackUi: UiFeedbackService,
    private readonly workflow: WorkflowEngineService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.loadComplaints();
    interval(CERTIFICATE_REFRESH_INTERVAL_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadComplaints());
  }

  loadComplaints() {
    this.loading = true;
    this.hasLoaded = false;
    this.feedback = '';
    this.complaintService.getByCitizen(this.session.userId).subscribe({
      next: (complaints) => {
        const orderedComplaints = [...complaints].sort((left, right) => {
          const leftTime = new Date(left.updatedAt || left.createdAt || 0).getTime();
          const rightTime = new Date(right.updatedAt || right.createdAt || 0).getTime();
          return rightTime - leftTime || right.id - left.id;
        });

        this.raisedComplaints = orderedComplaints.filter((complaint) => this.workflow.normalizeStatus(complaint.status) === 'SUBMITTED');
        this.activeComplaints = orderedComplaints.filter((complaint) =>
          !['SUBMITTED', 'ISSUED', 'REJECTED'].includes(this.workflow.normalizeStatus(complaint.status))
        );
        this.closedComplaints = orderedComplaints.filter((complaint) =>
          ['ISSUED', 'REJECTED'].includes(this.workflow.normalizeStatus(complaint.status))
        );
        this.selectedId =
          orderedComplaints.find((complaint) => complaint.id === this.selectedId)?.id ?? orderedComplaints[0]?.id ?? null;
        this.selectedRowId = this.selectedId;
        this.loading = false;
        this.hasLoaded = true;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.hasLoaded = true;
        this.feedbackTone = 'error';
        this.feedback = this.apiMessage.getErrorMessage(error, this.t('loadError'));
      }
    });
  }

  openComplaint(complaint: Complaint) {
    this.selectedId = complaint.id;
    this.selectedRowId = complaint.id;
    this.router.navigate(['/complaint-details', complaint.id], {
      state: { complaint }
    });
  }

  selectRow(row: Complaint, index?: number) {
    this.selectedId = row.id ?? index ?? null;
    this.selectedRowId = row.id ?? index ?? null;
  }

  getRowId(row: Complaint, index: number) {
    return row?.id ?? index;
  }

  goToCreate() {
    this.router.navigate(['/create-complaint']);
  }

  removeClosedComplaint(complaint: Complaint) {
    this.feedbackUi
      .confirm({
        title: 'Remove closed complaint',
        message: this.t('confirmRemove').replace('{title}', complaint.title),
        confirmLabel: this.t('remove'),
        tone: 'danger'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.complaintService.deactivate(complaint.id, this.session.userId).subscribe({
          next: (response) => {
            this.feedbackTone = 'success';
            this.feedback = this.apiMessage.getSuccessMessage(response, this.t('removedSuccess'));
            this.feedbackUi.success(this.feedback, 'Complaint removed');
            this.closedComplaints = this.closedComplaints.filter((item) => item.id !== complaint.id);
          },
          error: (error) => {
            this.feedbackTone = 'error';
            this.feedback = this.apiMessage.getErrorMessage(error, this.t('removeError'));
            this.feedbackUi.error(this.feedback, 'Remove failed');
          }
        });
      });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'SUBMITTED':
        return 'status-raised';
      case 'IN_REVIEW':
      case 'VERIFIED':
        return 'status-verified';
      case 'APPROVED':
      case 'ISSUED':
        return 'status-approved';
      case 'ASSIGNED':
      case 'IN_PROGRESS':
        return 'status-progress';
      case 'RESOLVED':
        return 'status-resolved';
      case 'REJECTED':
        return 'status-rejected';
      default:
        return 'status-raised';
    }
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

  t(key: keyof typeof COMPLAINT_LIST_TEXT) {
    return COMPLAINT_LIST_TEXT[key][this.language.currentLanguage] ?? COMPLAINT_LIST_TEXT[key].en;
  }

}


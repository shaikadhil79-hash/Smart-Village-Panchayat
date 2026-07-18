import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnnouncementAudience, AnnouncementItem, AnnouncementRequest } from '../../core/models/announcement.models';
import { AnnouncementService } from '../../core/services/announcement.service';
import { ApiMessageService } from '../../core/services/api-message.service';
import { LanguageService } from '../../core/services/language.service';
import { SessionService } from '../../core/services/session.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';

const ANNOUNCEMENT_TEXT = {
  title: { en: 'Announcements', ta: 'அறிவிப்புகள்', hi: 'घोषणाएं' },
  subtitle: {
    en: 'Important Smart Panchayat updates for citizens, officers, and administrators.',
    ta: 'குடிமக்கள், அலுவலர்கள் மற்றும் நிர்வாகிகளுக்கான முக்கிய ஸ்மார்ட் பஞ்சாயத்து புதுப்பிப்புகள்.',
    hi: 'नागरिकों, अधिकारियों और प्रशासकों के लिए महत्वपूर्ण स्मार्ट पंचायत अपडेट।'
  },
  latestNotices: { en: 'Latest Notices', ta: 'சமீபத்திய அறிவிப்புகள்', hi: 'नवीनतम सूचनाएं' },
  latestSubtitle: {
    en: 'Live announcements for citizens, staff, reviewers, and administrators.',
    ta: 'குடிமக்கள், பணியாளர்கள், மதிப்பாய்வாளர்கள் மற்றும் நிர்வாகிகளுக்கான நேரடி அறிவிப்புகள்.',
    hi: 'नागरिकों, कर्मचारियों, समीक्षकों और प्रशासकों के लिए लाइव घोषणाएं।'
  },
  refresh: { en: 'Refresh announcements', ta: 'அறிவிப்புகளை புதுப்பிக்கவும்', hi: 'घोषणाएं रीफ़्रेश करें' },
  editAnnouncement: { en: 'Edit Announcement', ta: 'அறிவிப்பை திருத்தவும்', hi: 'घोषणा संपादित करें' },
  publishAnnouncement: { en: 'Publish Announcement', ta: 'அறிவிப்பை வெளியிடவும்', hi: 'घोषणा प्रकाशित करें' },
  formSubtitle: {
    en: 'Create official notices for the selected audience. Managers and admins can publish from here.',
    ta: 'தேர்ந்தெடுக்கப்பட்ட பார்வையாளர்களுக்கான அதிகாரப்பூர்வ அறிவிப்புகளை உருவாக்கவும். மேலாளர்கள் மற்றும் நிர்வாகிகள் இங்கிருந்து வெளியிடலாம்.',
    hi: 'चयनित दर्शकों के लिए आधिकारिक सूचनाएं बनाएं। प्रबंधक और एडमिन यहां से प्रकाशित कर सकते हैं।'
  },
  titleLabel: { en: 'Title', ta: 'தலைப்பு', hi: 'शीर्षक' },
  titlePlaceholder: { en: 'Announcement title', ta: 'அறிவிப்பு தலைப்பு', hi: 'घोषणा शीर्षक' },
  categoryLabel: { en: 'Category', ta: 'வகை', hi: 'श्रेणी' },
  audienceLabel: { en: 'Audience', ta: 'பார்வையாளர்', hi: 'दर्शक' },
  publishedDate: { en: 'Published Date', ta: 'வெளியீட்டு தேதி', hi: 'प्रकाशन तिथि' },
  summaryLabel: { en: 'Summary', ta: 'சுருக்கம்', hi: 'सारांश' },
  summaryPlaceholder: { en: 'Short notice summary', ta: 'சுருக்கமான அறிவிப்பு சுருக்கம்', hi: 'संक्षिप्त सूचना सारांश' },
  detailsLabel: { en: 'Details', ta: 'விவரங்கள்', hi: 'विवरण' },
  detailsPlaceholder: { en: 'Detailed announcement content', ta: 'விரிவான அறிவிப்பு உள்ளடக்கம்', hi: 'विस्तृत घोषणा सामग्री' },
  updateAnnouncement: { en: 'Update Announcement', ta: 'அறிவிப்பை புதுப்பிக்கவும்', hi: 'घोषणा अपडेट करें' },
  cancelEdit: { en: 'Cancel Edit', ta: 'திருத்தத்தை ரத்து செய்', hi: 'संपादन रद्द करें' },
  loading: { en: 'Loading announcements...', ta: 'அறிவிப்புகள் ஏற்றப்படுகின்றன...', hi: 'घोषणाएं लोड हो रही हैं...' },
  empty: { en: 'No announcements are available for this audience yet.', ta: 'இந்த பார்வையாளர்களுக்கு இன்னும் அறிவிப்புகள் இல்லை.', hi: 'इस दर्शक समूह के लिए अभी कोई घोषणा उपलब्ध नहीं है।' },
  edit: { en: 'Edit', ta: 'திருத்து', hi: 'संपादित करें' },
  delete: { en: 'Delete', ta: 'நீக்கு', hi: 'हटाएं' },
  loadError: { en: 'Unable to load announcements.', ta: 'அறிவிப்புகளை ஏற்ற முடியவில்லை.', hi: 'घोषणाएं लोड नहीं हो सकीं।' },
  requiredError: { en: 'Title, category, and summary are required.', ta: 'தலைப்பு, வகை மற்றும் சுருக்கம் அவசியம்.', hi: 'शीर्षक, श्रेणी और सारांश आवश्यक हैं।' },
  updatedSuccess: { en: 'Announcement updated successfully.', ta: 'அறிவிப்பு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.', hi: 'घोषणा सफलतापूर्वक अपडेट हुई।' },
  publishedSuccess: { en: 'Announcement published successfully.', ta: 'அறிவிப்பு வெற்றிகரமாக வெளியிடப்பட்டது.', hi: 'घोषणा सफलतापूर्वक प्रकाशित हुई।' },
  saveError: { en: 'Unable to save the announcement.', ta: 'அறிவிப்பை சேமிக்க முடியவில்லை.', hi: 'घोषणा सहेजी नहीं जा सकी।' },
  deleteConfirm: { en: 'Delete announcement "{title}"?', ta: '"{title}" அறிவிப்பை நீக்கவா?', hi: '"{title}" घोषणा हटाएं?' },
  deleteSuccess: { en: 'Announcement deleted successfully.', ta: 'அறிவிப்பு வெற்றிகரமாக நீக்கப்பட்டது.', hi: 'घोषणा सफलतापूर्वक हटाई गई।' },
  deleteError: { en: 'Unable to delete the announcement.', ta: 'அறிவிப்பை நீக்க முடியவில்லை.', hi: 'घोषणा हटाई नहीं जा सकी।' },
  publicService: { en: 'Public Service', ta: 'பொது சேவை', hi: 'लोक सेवा' },
  citizenService: { en: 'Citizen Service', ta: 'குடிமக்கள் சேவை', hi: 'नागरिक सेवा' },
  communityCategory: { en: 'Community', ta: 'சமூகம்', hi: 'समुदाय' },
  emergency: { en: 'Emergency', ta: 'அவசரம்', hi: 'आपातकाल' },
  infrastructure: { en: 'Infrastructure', ta: 'அடிக்கட்டு வசதிகள்', hi: 'बुनियादी ढांचा' },
  health: { en: 'Health', ta: 'சுகாதாரம்', hi: 'स्वास्थ्य' },
  allRoles: { en: 'All roles', ta: 'அனைத்து பங்குகளும்', hi: 'सभी भूमिकाएं' },
  citizenAudience: { en: 'Citizen', ta: 'குடிமகன்', hi: 'नागरिक' },
  workerAudience: { en: 'Worker', ta: 'பணியாளர்', hi: 'कर्मचारी' },
  reviewerAudience: { en: 'Reviewer', ta: 'மதிப்பாய்வாளர்', hi: 'समीक्षक' },
  adminAudience: { en: 'Admin', ta: 'நிர்வாகி', hi: 'एडमिन' }
} as const;

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './announcements.component.html',
  styleUrl: './announcements.component.css'
})
export class AnnouncementsComponent implements OnInit {
  announcements: AnnouncementItem[] = [];
  selectedId: number | string | null = null;
  loading = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  editingAnnouncementId: number | null = null;
  form!: AnnouncementRequest;

  readonly categories = ['Public Service', 'Citizen Service', 'Community', 'Emergency', 'Infrastructure', 'Health'];
  readonly audienceOptions: AnnouncementAudience[] = ['ALL', 'CITIZEN', 'WORKER', 'REVIEWER', 'ADMIN'];

  constructor(
    private readonly announcementService: AnnouncementService,
    private readonly apiMessage: ApiMessageService,
    public readonly session: SessionService,
    public readonly language: LanguageService,
    private readonly feedback: UiFeedbackService
  ) {
    this.form = this.createEmptyForm();
  }

  ngOnInit() {
    this.refreshAnnouncements();
  }

  get canManageAnnouncements() {
    return this.session.canManageUsers;
  }

  refreshAnnouncements() {
    this.loading = true;
    this.message = '';

    const request = this.canManageAnnouncements
      ? this.announcementService.getAllAnnouncements()
      : this.announcementService.getAnnouncements(this.resolveAudience());

    request.subscribe({
      next: (announcements) => {
        this.announcements = announcements;
        this.selectedId = announcements.find((item) => item.id === this.selectedId)?.id ?? announcements[0]?.id ?? null;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('loadError'));
      }
    });
  }

  submitAnnouncement() {
    this.message = '';
    const payload = {
      ...this.form,
      title: this.form.title.trim(),
      category: this.form.category.trim(),
      summary: this.form.summary.trim(),
      content: this.form.content?.trim() || '',
      actorId: this.session.userId
    };

    if (!payload.title || !payload.category || !payload.summary) {
      this.messageTone = 'error';
      this.message = this.t('requiredError');
      this.feedback.warning(this.message, 'Missing required fields');
      return;
    }

    const request = this.editingAnnouncementId
      ? this.announcementService.updateAnnouncement(this.editingAnnouncementId, payload)
      : this.announcementService.createAnnouncement(payload);

    request.subscribe({
      next: () => {
        this.messageTone = 'success';
        this.message = this.editingAnnouncementId
          ? this.t('updatedSuccess')
          : this.t('publishedSuccess');
        this.feedback.success(this.message, this.editingAnnouncementId ? 'Announcement updated' : 'Announcement published');
        this.cancelEdit();
        this.refreshAnnouncements();
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('saveError'));
        this.feedback.error(this.message, 'Announcement not saved');
      }
    });
  }

  startEdit(item: AnnouncementItem) {
    this.selectedId = item.id;
    this.editingAnnouncementId = item.id;
    this.form = {
      title: item.title,
      category: item.category,
      summary: item.summary,
      content: item.content || '',
      audience: item.audience,
      publishedDate: item.publishedDate,
      actorId: this.session.userId
    };
  }

  cancelEdit() {
    this.editingAnnouncementId = null;
    this.form = this.createEmptyForm();
  }

  deleteAnnouncement(item: AnnouncementItem) {
    this.feedback
      .confirm({
        title: 'Delete announcement',
        message: this.t('deleteConfirm').replace('{title}', item.title),
        confirmLabel: this.t('delete'),
        tone: 'danger'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.announcementService.deleteAnnouncement(item.id, this.session.userId).subscribe({
          next: (response) => {
            this.messageTone = 'success';
            this.message = this.apiMessage.getSuccessMessage(response, this.t('deleteSuccess'));
            this.feedback.success(this.message, 'Announcement deleted');
            this.refreshAnnouncements();
          },
          error: (error) => {
            this.messageTone = 'error';
            this.message = this.apiMessage.getErrorMessage(error, this.t('deleteError'));
            this.feedback.error(this.message, 'Delete failed');
          }
        });
      });
  }

  formatAudience(value: AnnouncementAudience) {
    const labels: Record<AnnouncementAudience, keyof typeof ANNOUNCEMENT_TEXT> = {
      ALL: 'allRoles',
      CITIZEN: 'citizenAudience',
      WORKER: 'workerAudience',
      REVIEWER: 'reviewerAudience',
      ADMIN: 'adminAudience'
    };
    return this.t(labels[value]);
  }

  formatCategory(value: string) {
    const labels: Record<string, keyof typeof ANNOUNCEMENT_TEXT> = {
      'Public Service': 'publicService',
      'Citizen Service': 'citizenService',
      Community: 'communityCategory',
      Emergency: 'emergency',
      Infrastructure: 'infrastructure',
      Health: 'health'
    };
    const key = labels[value];
    return key ? this.t(key) : value;
  }

  onSelect(item: AnnouncementItem) {
    this.selectedId = item.id;
  }

  private resolveAudience(): AnnouncementAudience {
    return this.session.role;
  }

  private createEmptyForm(): AnnouncementRequest {
    return {
      title: '',
      category: 'Public Service',
      summary: '',
      content: '',
      audience: 'ALL',
      publishedDate: new Date().toISOString().slice(0, 10),
      actorId: this.session.userId
    };
  }

  t(key: keyof typeof ANNOUNCEMENT_TEXT) {
    return ANNOUNCEMENT_TEXT[key][this.language.currentLanguage] ?? ANNOUNCEMENT_TEXT[key].en;
  }
}

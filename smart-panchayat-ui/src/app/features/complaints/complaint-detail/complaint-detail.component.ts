import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ComplaintService } from '../../../core/services/complaint.service';
import {
  Complaint,
  ComplaintDuplicateInsight,
  ComplaintHistoryItem,
  ComplaintIntelligenceSummary
} from '../../../core/models/complaint.models';
import { MasterService } from '../../../core/services/master.service';
import { WorkflowEngineService } from '../../../core/services/workflow-engine.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

declare const L: any;

@Component({
  selector: 'app-complaint-detail',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './complaint-detail.component.html',
  styleUrl: './complaint-detail.component.css'
})
export class ComplaintDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  complaint: Complaint | null = null;
  history: ComplaintHistoryItem[] = [];
  duplicateInsight: ComplaintDuplicateInsight | null = null;
  intelligenceSummary: ComplaintIntelligenceSummary | null = null;
  imageUrl: string | SafeUrl = '';
  loading = false;
  historyLoading = false;

  private imageCandidates: string[] = [];
  private currentImageIndex = 0;
  private isViewReady = false;

  private map: any;
  private marker: any;
  private readonly backendBaseUrl = this.getBackendBaseUrl();
  private objectUrl: string | null = null;
  private imageLoadVersion = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer,
    private complaintService: ComplaintService,
    private masterService: MasterService,
    private readonly workflow: WorkflowEngineService
  ) {
    this.complaint = this.getSelectedComplaint();
    this.setComplaintData(this.complaint);
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const complaintId = params.get('id');
      this.loadComplaintDetails(complaintId);
    });
  }

  ngAfterViewInit() {
    this.isViewReady = true;

    if (this.hasValidCoordinates) {
      this.initializeMap();
    }
  }

  ngOnDestroy() {
    this.revokeObjectUrl();

    if (this.map) {
      this.map.remove();
    }
  }

  get title() {
    return this.complaint?.title || 'Untitled complaint';
  }

  get category() {
    return this.complaint?.category || 'General';
  }

  get description() {
    return this.complaint?.description || 'No description provided.';
  }

  get statusLabel() {
    const status = this.complaint?.status || 'RAISED';
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (letter: string) => letter.toUpperCase());
  }

  get duplicateWarningVisible() {
    return !!this.duplicateInsight?.duplicateLikely;
  }

  get hotspotWardName() {
    return this.intelligenceSummary?.hotspotWard?.wardName || '-';
  }

  get hotspotWardCount() {
    return this.intelligenceSummary?.hotspotWard?.count || 0;
  }

  get aiConfidenceLabel() {
    const confidence = this.complaint?.aiConfidence;
    if (confidence === null || confidence === undefined || Number.isNaN(confidence)) {
      return '-';
    }

    return `${Math.round(confidence * 100)}%`;
  }

  get isHotspotWardComplaint() {
    const hotspotWardId = this.intelligenceSummary?.hotspotWard?.wardId;
    return !!this.complaint?.wardId && !!hotspotWardId && this.complaint.wardId === hotspotWardId;
  }

  get slaStateLabel() {
    if (!this.complaint) {
      return '-';
    }

    if (this.complaint.status === 'SLA_BREACHED') {
      return 'SLA breached';
    }

    if (this.isClosedStatus(this.complaint.status)) {
      return 'Closed within workflow';
    }

    const deadline = this.getSlaDeadlineDate();
    if (!deadline) {
      return 'SLA unavailable';
    }

    return deadline.getTime() < Date.now() ? 'Overdue' : 'Within SLA';
  }

  get slaDeadlineLabel() {
    const deadline = this.getSlaDeadlineDate();
    if (!deadline) {
      return '-';
    }

    return deadline.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get createdAtLabel() {
    const rawValue = this.complaint?.createdAt || this.complaint?.updatedAt;
    if (!rawValue) {
      return '-';
    }

    const parsed = new Date(rawValue);
    if (Number.isNaN(parsed.getTime())) {
      return '-';
    }

    return parsed.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  get latitude() {
    return this.getCoordinateValue(['latitude', 'lat'], ['latitude', 'lat']);
  }

  get longitude() {
    return this.getCoordinateValue(['longitude', 'lng', 'lon'], ['longitude', 'lng', 'lon']);
  }

  get hasValidCoordinates() {
    return this.latitude !== null && this.longitude !== null;
  }

  get locationLabel() {
    const parts = [
      this.complaint?.wardName,
      this.complaint?.villageName,
      this.complaint?.panchayatName,
      this.complaint?.districtName
    ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0);

    return parts.length ? parts.join(', ') : 'Location not available.';
  }

  back() {
    this.router.navigate(['/complaints']);
  }

  refreshComplaint() {
    const complaintId = this.route.snapshot.paramMap.get('id') || this.complaint?.id?.toString() || null;
    this.loadComplaintDetails(complaintId);
  }

  getStatusClass(status: string) {
    return this.workflow.getStatusClass(status);
  }

  get timeline() {
    return this.complaint
      ? this.workflow.getTimeline(
          this.workflow.normalizeStatus(this.complaint.status),
          this.workflow.getTimelineDatesForComplaint(this.complaint, this.history)
        )
      : [];
  }

  onImageError() {
    this.currentImageIndex += 1;
    this.loadCurrentImageCandidate();
  }

  private getSelectedComplaint() {
    const navigation = this.router.getCurrentNavigation();
    const stateComplaint = navigation?.extras?.state?.['complaint'] || history.state?.complaint;

    if (stateComplaint) {
      return stateComplaint;
    }

    const storedComplaint = sessionStorage.getItem('selectedComplaint');
    return storedComplaint ? JSON.parse(storedComplaint) : null;
  }

  private loadComplaintDetails(routeComplaintId: string | null) {
    const complaintId = routeComplaintId || this.complaint?.id;
    if (!complaintId) {
      return;
    }

    this.loading = true;
    this.history = [];

    this.complaintService.getById(complaintId).subscribe({
      next: (response: any) => {
        const complaint = response?.data || response;
        this.setComplaintData({
          ...complaint
        });
        this.resolveLocationDetails();
        this.loadIntelligenceData();
        this.loadHistory(Number(complaintId));
        sessionStorage.setItem('selectedComplaint', JSON.stringify(this.complaint));
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        console.error('Unable to load complaint details', error);
        this.loading = false;
      }
    });
  }

  private loadHistory(complaintId: number) {
    if (!complaintId) {
      return;
    }

    this.historyLoading = true;

    this.complaintService.getHistory(complaintId).subscribe({
      next: (history) => {
        this.history = history;
        this.historyLoading = false;
      },
      error: () => {
        this.history = [];
        this.historyLoading = false;
      }
    });
  }

  private loadIntelligenceData() {
    if (!this.complaint) {
      return;
    }

    this.complaintService.getIntelligenceSummary().subscribe({
      next: (summary) => {
        this.intelligenceSummary = summary;
      },
      error: () => {
        this.intelligenceSummary = null;
      }
    });

    this.complaintService.checkDuplicate(
      this.complaint.category || 'Other',
      this.latitude,
      this.longitude,
      this.complaint.wardId ?? null,
      0.5,
      this.complaint.id,
      this.complaint.title,
      this.complaint.description,
      this.complaint.citizenId
    ).subscribe({
      next: (insight) => {
        this.duplicateInsight = insight;
      },
      error: () => {
        this.duplicateInsight = null;
      }
    });
  }

  private toCoordinate(value: unknown) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numericValue = Number(value);
    return Number.isNaN(numericValue) ? null : numericValue;
  }

  private getCoordinateValue(primaryKeys: string[], nestedKeys: string[]) {
    const complaintRecord = this.complaint as Record<string, unknown> | null;
    const directValue = primaryKeys
      .map((key) => complaintRecord?.[key])
      .find((value) => value !== undefined && value !== null && value !== '');

    if (directValue !== undefined) {
      return this.toCoordinate(directValue);
    }

    const nestedRecord = complaintRecord as Record<string, any> | null;
    const locationValue = nestedKeys
      .map((key) => nestedRecord?.['location']?.[key] ?? nestedRecord?.['coordinates']?.[key])
      .find((value) => value !== undefined && value !== null && value !== '');

    return this.toCoordinate(locationValue);
  }

  private resolveLocationDetails() {
    const wardId = this.complaint?.wardId;
    if (!wardId) {
      return;
    }

    this.masterService.getFullLocation(wardId).subscribe({
      next: (location) => {
        if (!this.complaint) {
          return;
        }

        this.complaint = {
          ...this.complaint,
          wardName: this.complaint.wardName || location.wardName || location.ward,
          villageName: this.complaint.villageName || location.villageName || location.village,
          panchayatName: this.complaint.panchayatName || location.panchayatName || location.panchayat,
          districtName: this.complaint.districtName || location.districtName || location.district,
          villageId: this.complaint.villageId || location.villageId || null
        };
        sessionStorage.setItem('selectedComplaint', JSON.stringify(this.complaint));
      }
    });
  }

  private initializeMap() {
    if (typeof L === 'undefined') {
      return;
    }

    if (!this.map) {
      this.map = L.map('complaint-detail-map', {
        center: [this.latitude, this.longitude],
        zoom: 15,
        dragging: false,
        touchZoom: false,
        doubleClickZoom: false,
        scrollWheelZoom: false,
        boxZoom: false,
        keyboard: false,
        zoomControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(this.map);
    } else {
      this.map.setView([this.latitude, this.longitude], 15);
    }

    if (!this.marker) {
      this.marker = L.marker([this.latitude, this.longitude]).addTo(this.map);
    } else {
      this.marker.setLatLng([this.latitude, this.longitude]);
    }

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  private resolveImageUrl(complaint: any) {
    const complaintId = complaint?.id || complaint?.complaintId;
    const rawCandidates = [
      complaint?.imageUrl,
      complaint?.imagePath,
      complaint?.image,
      complaint?.imageName,
      complaint?.photo,
      complaint?.photoUrl,
      complaint?.attachmentUrl,
      complaint?.attachment,
      complaint?.filePath,
      complaint?.fileName,
      complaint?.documentUrl,
      complaint?.documentPath,
      complaint?.image?.url,
      complaint?.image?.path,
      complaint?.image?.name,
      complaint?.image?.fileName,
      complaint?.attachment?.url,
      complaint?.attachment?.path,
      complaint?.attachment?.name,
      complaint?.attachment?.fileName,
      complaint?.file?.url,
      complaint?.file?.path,
      complaint?.file?.name,
      complaint?.file?.fileName,
      complaint?.document?.url,
      complaint?.document?.path,
      complaint?.document?.name,
      complaint?.document?.fileName
    ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0);

    if (complaintId) {
      rawCandidates.push(
        `${this.baseBackendApiUrl}/complaints/${complaintId}/image`,
        `${this.baseBackendApiUrl}/complaints/${complaintId}/photo`,
        `${this.baseBackendApiUrl}/complaints/${complaintId}/attachment`
      );
    }

    return Array.from(
      new Set(
        rawCandidates.flatMap((value) => this.expandImageCandidate(value))
      )
    );
  }

  private setComplaintData(complaint: any) {
    this.complaint = complaint;
    this.imageCandidates = this.resolveImageUrl(complaint);
    this.currentImageIndex = 0;
    this.imageLoadVersion += 1;
    this.loadCurrentImageCandidate();

    if (this.isViewReady && this.hasValidCoordinates) {
      this.initializeMap();
    }
  }

  private getSlaDeadlineDate() {
    const rawValue = this.complaint?.slaDeadline;
    if (!rawValue) {
      return null;
    }

    const parsed = new Date(rawValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  private isClosedStatus(status: string) {
    return ['RESOLVED', 'CLOSED', 'REJECTED'].includes(status);
  }

  private getBackendBaseUrl() {
    const currentOrigin = window.location.origin;
    return currentOrigin.includes(':4200')
      ? currentOrigin.replace(':4200', ':8080')
      : 'http://localhost:8080';
  }

  private get baseBackendApiUrl() {
    return `${this.backendBaseUrl}/api`;
  }

  private normalizeImageUrl(url: string) {
    try {
      return encodeURI(url);
    } catch {
      return url;
    }
  }

  private expandImageCandidate(imageValue: string) {
    const trimmedValue = imageValue.trim();
    if (!trimmedValue) {
      return [];
    }

    if (/^(https?:\/\/|data:|blob:)/i.test(trimmedValue)) {
      return [this.normalizeImageUrl(trimmedValue)];
    }

    if (trimmedValue.startsWith('/api/')) {
      return [this.normalizeImageUrl(`${this.backendBaseUrl}${trimmedValue}`)];
    }

    if (trimmedValue.startsWith('/')) {
      return [
        this.normalizeImageUrl(`${this.backendBaseUrl}${trimmedValue}`),
        this.normalizeImageUrl(`${this.backendBaseUrl}/uploads${trimmedValue}`)
      ];
    }

    return [
      this.normalizeImageUrl(`${this.backendBaseUrl}/uploads/${trimmedValue}`),
      this.normalizeImageUrl(`${this.backendBaseUrl}/${trimmedValue}`),
      this.normalizeImageUrl(`${this.backendBaseUrl}/uploads/complaints/${trimmedValue}`),
      this.normalizeImageUrl(`${this.baseBackendApiUrl}/files/${trimmedValue}`)
    ];
  }

  private loadCurrentImageCandidate() {
    const loadVersion = this.imageLoadVersion;
    const candidate = this.imageCandidates[this.currentImageIndex] || '';
    if (!candidate) {
      if (loadVersion === this.imageLoadVersion) {
        this.setImageUrl('');
      }
      return;
    }

    if (candidate.startsWith('data:') || candidate.startsWith('blob:')) {
      if (loadVersion === this.imageLoadVersion) {
        this.setImageUrl(candidate);
      }
      return;
    }

    if (!/^https?:\/\//i.test(candidate)) {
      if (loadVersion === this.imageLoadVersion) {
        this.setImageUrl(candidate);
      }
      return;
    }

    this.complaintService.getProtectedImage(candidate).subscribe({
      next: (blob: Blob) => {
        if (loadVersion !== this.imageLoadVersion) {
          return;
        }

        this.revokeObjectUrl();
        this.objectUrl = URL.createObjectURL(blob);
        this.imageUrl = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);
      },
      error: () => {
        if (loadVersion !== this.imageLoadVersion) {
          return;
        }

        this.currentImageIndex += 1;
        this.loadCurrentImageCandidate();
      }
    });
  }

  private setImageUrl(url: string | SafeUrl) {
    if (typeof url === 'string' && !url.startsWith('blob:')) {
      this.revokeObjectUrl();
    }

    this.imageUrl = url;
  }

  private revokeObjectUrl() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }
}

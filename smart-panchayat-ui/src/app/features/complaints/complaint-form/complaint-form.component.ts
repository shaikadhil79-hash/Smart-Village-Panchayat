import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, merge, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, filter, finalize, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { ComplaintAiAnalysis, ComplaintCreateRequest, ComplaintDuplicateInsight } from '../../../core/models/complaint.models';
import { ComplaintService } from '../../../core/services/complaint.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { LanguageService } from '../../../core/services/language.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { SessionService } from '../../../core/services/session.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

declare const L: any;

@Component({
  selector: 'app-complaint-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './complaint-form.component.html',
  styleUrls: ['./complaint-form.component.css']
})
export class ComplaintFormComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly categories = ['Water Supply', 'Road Damage', 'Street Light', 'Garbage', 'Drainage', 'Electricity Issue', 'Public Safety', 'Other'];
  readonly titleMinLength = 5;
  readonly descriptionMinLength = 10;
  readonly form;
  readonly searchLanguageLabel = this.getSearchLanguageLabel();

  selectedFile: File | null = null;
  selectedFileName = '';
  isSubmitting = false;
  isLocating = false;
  locationMessage = '';
  mapSearch = '';
  isSearchingMap = false;
  submitMessage = '';
  submitTone: 'info' | 'success' | 'error' = 'info';
  duplicateInsight: ComplaintDuplicateInsight | null = null;
  aiAnalysis: ComplaintAiAnalysis | null = null;
  aiAnalyzing = false;
  aiStatusMessage = '';
  aiStatusTone: 'info' | 'warning' | 'error' = 'info';
  readonly aiLoadingSteps = [
    'Understanding your complaint...',
    'Analyzing context and intent...',
    'Identifying category...',
    'Generating summary...',
    'Evaluating urgency...'
  ];
  aiCurrentStepIndex = 0;
  showPriority = false;
  showManualCategoryOverride = false;
  duplicateCheckPending = false;
  private lastDuplicateLookupKey = '';
  private manualCategoryOverride = false;
  private readonly manualAiTrigger$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private aiRequestSequence = 0;
  private activeAiRequestId = 0;
  private aiSlowTimer: ReturnType<typeof setTimeout> | null = null;
  private aiHardStopTimer: ReturnType<typeof setTimeout> | null = null;
  private aiProgressTimer: ReturnType<typeof setTimeout> | null = null;
  private aiStageTimers: ReturnType<typeof setTimeout>[] = [];

  @ViewChild('complaintLocationMap') private mapContainer?: ElementRef<HTMLDivElement>;
  private map: any;
  private marker: any;

  constructor(
    private fb: FormBuilder,
    private service: ComplaintService,
    private authService: AuthService,
    private readonly session: SessionService,
    private router: Router,
    private apiMessage: ApiMessageService,
    public language: LanguageService,
    private readonly feedback: UiFeedbackService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {
    const role = this.authService.getCurrentRole();
    this.showPriority = role === 'ADMIN' || role === 'PANCHAYAT_ADMIN';

    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(this.titleMinLength), Validators.maxLength(255)]],
      category: ['', Validators.required],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(this.descriptionMinLength),
          Validators.maxLength(2000)
        ]
      ],
      latitude: [''],
      longitude: ['']
    });

  }

  ngOnInit() {
    this.setupAiAnalysis();
  }

  ngAfterViewInit() {
    this.initializeMap();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    this.clearAiStageTimers();
    this.destroyMap();
  }

  get titleControl() {
    return this.form.get('title');
  }

  get categoryControl() {
    return this.form.get('category');
  }

  get descriptionControl() {
    return this.form.get('description');
  }

  get latitudeControl() {
    return this.form.get('latitude');
  }

  get longitudeControl() {
    return this.form.get('longitude');
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.selectedFile = file;
    this.selectedFileName = file?.name ?? '';
  }

  get duplicateWarningMessage() {
    if (!this.duplicateInsight?.duplicateLikely) {
      return '';
    }

    const language = this.language.currentLanguage;
    const category = this.duplicateInsight.category || this.categoryControl?.value || 'complaint';
    const count = this.duplicateInsight.nearbyMatchCount;
    const ward = this.duplicateInsight.wardName;

    if (language === 'ta') {
      return `${category} வகையில் அருகிலுள்ள பகுதியில் ${count} இதேபோன்ற புகார் ஏற்கனவே உள்ளது${ward ? ` (${ward})` : ''}.`;
    }

    if (language === 'hi') {
      return `${category} श्रेणी में आसपास ${count} समान शिकायत पहले से मौजूद है${ward ? ` (${ward})` : ''}।`;
    }

    return `${count} similar ${category} complaint${count === 1 ? '' : 's'} already exist nearby${ward ? ` in ${ward}` : ''}.`;
  }

  get duplicateWarningMatches() {
    return this.duplicateInsight?.nearbyMatches?.slice(0, 3) ?? [];
  }

  get aiSuggestedCategory() {
    return this.aiAnalysis?.category || this.aiAnalysis?.predictedCategory || '';
  }

  get aiDisplaySummary() {
    return this.aiAnalysis?.summary?.trim() || '';
  }

  analyzeWithAi() {
    if (this.titleControl?.invalid || this.descriptionControl?.invalid) {
      this.form.markAllAsTouched();
      this.submitTone = 'error';
      this.submitMessage = 'Please enter a valid title and description before AI analysis.';
      this.feedback.warning(this.submitMessage, 'AI assist unavailable');
      return;
    }

    this.submitMessage = '';
    this.manualAiTrigger$.next();
  }

  applyAiCategory() {
    if (!this.aiSuggestedCategory) {
      return;
    }

    this.manualCategoryOverride = false;
    this.showManualCategoryOverride = false;
    this.categoryControl?.setValue(this.aiSuggestedCategory);
    this.checkDuplicateWarning();
  }

  enableManualCategoryOverride() {
    this.showManualCategoryOverride = true;
    this.manualCategoryOverride = true;
  }

  onManualCategoryChange() {
    this.manualCategoryOverride = true;
    this.showManualCategoryOverride = true;
    this.checkDuplicateWarning();
  }

  useCurrentLocation() {
    if (!('geolocation' in navigator)) {
      this.locationMessage = 'Location is not supported in this browser. Please enter coordinates manually.';
      return;
    }

    this.isLocating = true;
    this.locationMessage = 'Fetching current location...';

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.setCoordinates(position.coords.latitude, position.coords.longitude);
        this.focusMap(position.coords.latitude, position.coords.longitude, 16);
        this.isLocating = false;
        this.locationMessage = 'Current location added.';
        this.checkDuplicateWarning();
      },
      (error) => {
        this.isLocating = false;
        this.locationMessage = this.getLocationErrorMessage(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  }

  cancel() {
    this.router.navigate(['/dashboard']);
  }

  refreshForm() {
    this.form.reset({
      title: '',
      category: '',
      description: '',
      latitude: '',
      longitude: ''
    });
    this.selectedFile = null;
    this.selectedFileName = '';
    this.submitMessage = '';
    this.duplicateInsight = null;
    this.aiAnalysis = null;
    this.aiAnalyzing = false;
    this.aiStatusMessage = '';
    this.aiStatusTone = 'info';
    this.showManualCategoryOverride = false;
    this.manualCategoryOverride = false;
    this.lastDuplicateLookupKey = '';
    this.locationMessage = '';
    this.mapSearch = '';
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    this.clearAiStageTimers();

    if (this.map) {
      this.map.setView([20.5937, 78.9629], 5);
    }

    if (this.marker) {
      this.map?.removeLayer(this.marker);
      this.marker = null;
    }
  }

  async searchMapLocation() {
    const query = this.mapSearch.trim();
    if (!query) {
      this.locationMessage = 'Enter a place name to search on the map.';
      return;
    }

    this.isSearchingMap = true;
    this.locationMessage = 'Searching location on map...';

    try {
      const languagePreference = this.getLanguagePreference();
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=${encodeURIComponent(languagePreference)}&q=${encodeURIComponent(query)}`,
        {
          headers: {
            Accept: 'application/json',
            'Accept-Language': languagePreference
          }
        }
      );

      if (!response.ok) {
        throw new Error('Search request failed');
      }

      const results = await response.json();
      const match = results?.[0];

      if (!match) {
        this.locationMessage = 'No matching location found. Try a different place name or click the map.';
        return;
      }

      const latitude = Number(match.lat);
      const longitude = Number(match.lon);
      this.setCoordinates(latitude, longitude);
      this.focusMap(latitude, longitude, 16);
      const locationName = match.display_name || query;
      this.locationMessage = `Location selected from map search: ${locationName}`;
      this.checkDuplicateWarning();
    } catch (error) {
      console.error('Map search failed', error);
      this.locationMessage = 'Unable to search location right now. You can click the map or enter coordinates manually.';
    } finally {
      this.isSearchingMap = false;
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.submitTone = 'error';
      this.submitMessage = this.getValidationMessage();
      this.feedback.warning('Please fill all required fields');
      return;
    }

    const latitude = this.parseCoordinate(this.latitudeControl?.value);
    const longitude = this.parseCoordinate(this.longitudeControl?.value);

    if (!this.hasCompleteLocation(latitude, longitude)) {
      this.submitTone = 'error';
      this.submitMessage = 'Please provide both latitude and longitude, or use the current location button.';
      this.feedback.warning('Please fill all required fields');
      return;
    }

    if (!this.hasValidCoordinateRange(latitude, longitude)) {
      this.submitTone = 'error';
      this.submitMessage =
        'Please enter valid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.';
      this.feedback.warning('Please check required fields');
      return;
    }

    const category = this.categoryControl?.value?.trim() || this.aiSuggestedCategory || '';
    const priority = this.normalizePriority(this.aiAnalysis?.priority);
    const citizenId = this.session.userId;

    if (!category) {
      this.submitTone = 'error';
      this.submitMessage = 'Please wait for AI analysis or choose a category manually before submitting.';
      this.feedback.warning('Please fill all required fields');
      this.showManualCategoryOverride = true;
      return;
    }

    if (!priority) {
      this.submitTone = 'error';
      this.submitMessage = 'Priority is required before submission. Wait for AI analysis or reanalyze the complaint.';
      this.feedback.warning('Please fill all required fields');
      return;
    }

    if (!citizenId) {
      this.submitTone = 'error';
      this.submitMessage = 'Citizen session is missing. Please log in again and resubmit the complaint.';
      this.feedback.warning(this.submitMessage, 'Citizen required');
      return;
    }

    const request: ComplaintCreateRequest = {
      title: this.titleControl?.value?.trim() || '',
      category,
      priority,
      description: this.descriptionControl?.value?.trim() || '',
      latitude,
      longitude,
      citizenId
    };

    this.isSubmitting = true;
    this.submitMessage = '';

    this.service.createComplaint(request, this.selectedFile).subscribe({
      next: (response) => {
        this.isSubmitting = false;
      this.aiAnalysis = {
          predictedCategory: response.category || response.aiPredictedCategory || null,
          confidence: response.aiConfidence ?? null,
          summary: response.summary || response.aiSummary || null,
          priority: response.priority ?? null,
          priorityConfidence: response.priorityConfidence ?? null,
          model: response.aiModel ?? null,
          modelAvailable: !!(response.category || response.aiPredictedCategory),
          partialFallback: false,
          failedComponents: [],
          message: null
        };
        this.submitTone = 'success';
        this.submitMessage = this.apiMessage.getSuccessMessage(response, 'Complaint submitted successfully.');
        this.feedback.success('Complaint submitted successfully');
        this.router.navigate(['/complaint-details', response.id], {
          state: {
            complaint: response
          }
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.submitTone = 'error';
        this.submitMessage = this.apiMessage.getErrorMessage(
          err,
          'Failed to submit complaint. Please check required fields'
        );
        this.feedback.error(this.submitMessage);
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  checkDuplicateWarning() {
    const category = this.categoryControl?.value;
    const latitude = this.parseCoordinate(this.latitudeControl?.value);
    const longitude = this.parseCoordinate(this.longitudeControl?.value);

    if (!category || latitude === null || longitude === null || !this.hasValidCoordinateRange(latitude, longitude)) {
      this.duplicateInsight = null;
      this.lastDuplicateLookupKey = '';
      return;
    }

    const lookupKey = `${category}|${latitude.toFixed(4)}|${longitude.toFixed(4)}`;
    if (lookupKey === this.lastDuplicateLookupKey) {
      return;
    }

    this.duplicateCheckPending = true;
    this.lastDuplicateLookupKey = lookupKey;

    const citizenIdRaw = localStorage.getItem('userId');
    const citizenId = citizenIdRaw ? Number(citizenIdRaw) : null;

    this.service.checkDuplicate(
      category,
      latitude,
      longitude,
      null,
      0.5,
      null,
      this.titleControl?.value,
      this.descriptionControl?.value,
      citizenId !== null && !Number.isNaN(citizenId) ? citizenId : null
    ).subscribe({
      next: (insight) => {
        this.duplicateInsight = insight;
        this.duplicateCheckPending = false;
      },
      error: () => {
        this.duplicateCheckPending = false;
      }
    });
  }

  private getValidationMessage() {
    if (this.titleControl?.hasError('required')) {
      return 'Please enter a title.';
    }

    if (this.titleControl?.hasError('minlength')) {
      return `Title must be at least ${this.titleMinLength} characters long.`;
    }

    if (this.descriptionControl?.hasError('required')) {
      return 'Please enter a description.';
    }

    if (this.descriptionControl?.hasError('minlength')) {
      return `Description must be at least ${this.descriptionMinLength} characters long.`;
    }

    if (this.categoryControl?.hasError('required')) {
      return 'Please choose a category.';
    }

    return 'Please fill in all required fields.';
  }

  private parseCoordinate(value: string | null | undefined) {
    const normalized = value?.toString().trim();
    return normalized ? Number(normalized) : null;
  }

  private normalizePriority(priority: string | null | undefined) {
    const normalized = priority?.trim().toUpperCase();
    return normalized && ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(normalized) ? normalized : null;
  }

  private setupAiAnalysis() {
    const autoAiTrigger$ = this.form.valueChanges.pipe(
      debounceTime(800),
      map(() => this.buildAiPayload()),
      distinctUntilChanged((previous, current) =>
        previous.title === current.title &&
        previous.description === current.description &&
        previous.category === current.category
      ),
      tap((payload) => {
        if (!this.hasEnoughAiText(payload)) {
          this.resetAiAssistState();
        }
      }),
      filter((payload) => this.hasEnoughAiText(payload)),
      map((payload) => ({ payload, force: false as const }))
    );

    const manualAiTrigger$ = this.manualAiTrigger$.pipe(
      map(() => this.buildAiPayload()),
      tap((payload) => {
        if (!this.hasEnoughAiText(payload)) {
          this.resetAiAssistState();
          this.aiStatusTone = 'warning';
          this.aiStatusMessage = 'Enter a longer title and description to reanalyze.';
        }
      }),
      filter((payload) => this.hasEnoughAiText(payload)),
      map((payload) => ({ payload, force: true as const }))
    );

    merge(autoAiTrigger$, manualAiTrigger$)
      .pipe(
        takeUntil(this.destroy$),
        switchMap(({ payload, force }) => {
          this.beginAiAnalysis(payload);
          const requestId = this.activeAiRequestId;

          return this.service.analyzeComplaintStages(payload).pipe(
            map((event) => ({ ...event, requestId, failed: false as const, force })),
            catchError((error) => {
              console.error('AI request error received in form', { requestId, error });
              return of({
                stage: 'complete' as const,
                analysis: null,
                requestId,
                failed: true as const,
                force,
                message: this.getAiErrorMessage(error)
              });
            }),
            finalize(() => {
              if (requestId === this.activeAiRequestId) {
                this.finishAiAnalysis();
              }
            })
          );
        })
      )
      .subscribe((res) => {
        const { analysis, requestId, failed, stage } = res;

        if (requestId !== this.activeAiRequestId) {
          return;
        }

        if (failed) {
          const message = 'message' in res ? res.message : 'AI unavailable';
          this.aiStatusTone = 'warning';
          this.aiStatusMessage = message;
          this.showManualCategoryOverride = true;
          if (!this.aiAnalysis?.category && !this.aiAnalysis?.predictedCategory) {
            this.aiAnalysis = null;
          }
          return;
        }

        if (!analysis) {
          this.aiStatusTone = 'warning';
          this.aiStatusMessage = 'AI unavailable. You can still submit complaint.';
          this.showManualCategoryOverride = true;
          if (!this.aiAnalysis?.category && !this.aiAnalysis?.predictedCategory) {
            this.aiAnalysis = null;
          }
          return;
        }

        if (stage === 'complete') {
          this.applyAiAnalysisResult(analysis);
          this.finishAiAnalysis();
          return;
        }

        if (!this.aiAnalyzing) {
          return;
        }

        this.applyAiStageResult(analysis, stage);
      });
  }

  private buildAiPayload() {
    return {
      title: this.titleControl?.value?.trim() || '',
      description: this.descriptionControl?.value?.trim() || '',
      category: this.manualCategoryOverride ? this.categoryControl?.value || null : null
    };
  }

  private beginAiAnalysis(payload: { title: string; description: string; category: string | null }) {
    this.activeAiRequestId = ++this.aiRequestSequence;
    this.aiAnalyzing = true;
    this.aiStatusTone = 'info';
    this.aiCurrentStepIndex = 0;
    this.aiStatusMessage = this.aiLoadingSteps[this.aiCurrentStepIndex];
    this.submitMessage = '';
    this.clearAiStageTimers();
    console.log('AI request started', {
      requestId: this.activeAiRequestId,
      titleLength: payload.title.length,
      descriptionLength: payload.description.length,
      category: payload.category
    });
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    this.scheduleNextAiProgressStep();
    this.aiStageTimers.push(setTimeout(() => {
      if (!this.aiAnalyzing) {
        return;
      }
      this.aiCurrentStepIndex = Math.max(this.aiCurrentStepIndex, 2);
      this.aiStatusMessage = this.aiLoadingSteps[this.aiCurrentStepIndex];
      this.changeDetectorRef.detectChanges();
    }, 3500));
    this.aiStageTimers.push(setTimeout(() => {
      if (!this.aiAnalyzing) {
        return;
      }
      this.aiCurrentStepIndex = Math.max(this.aiCurrentStepIndex, 3);
      this.aiStatusMessage = this.aiLoadingSteps[this.aiCurrentStepIndex];
      this.changeDetectorRef.detectChanges();
    }, 4200));
    this.aiSlowTimer = setTimeout(() => {
      if (this.aiAnalyzing) {
        this.aiStatusTone = 'warning';
        this.aiStatusMessage = 'AI is taking longer than expected. Preparing a fallback...';
        this.changeDetectorRef.detectChanges();
      }
    }, 5000);
    this.aiHardStopTimer = setTimeout(() => {
      if (this.aiAnalyzing && this.activeAiRequestId === this.aiRequestSequence) {
        this.forceAiFallback('AI is taking longer than expected. You can continue with fallback AI values.');
      }
    }, 6500);
  }

  private finishAiAnalysis() {
    console.log('AI request finished', {
      requestId: this.activeAiRequestId
    });
    this.aiAnalyzing = false;
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    if (
      this.aiLoadingSteps.includes(this.aiStatusMessage) ||
      this.aiStatusMessage.startsWith('Still analyzing') ||
      this.aiStatusMessage.startsWith('Some AI insights are taking longer')
    ) {
      this.aiStatusMessage = '';
      this.aiStatusTone = 'info';
    }
  }

  private applyAiAnalysisResult(analysis: ComplaintAiAnalysis) {
    console.log('AI response received', analysis);
    const mappedAnalysis: ComplaintAiAnalysis = {
      ...analysis,
      category: analysis.category?.trim() || analysis.predictedCategory?.trim() || null,
      predictedCategory: analysis.predictedCategory?.trim() || analysis.category?.trim() || null,
      summary: analysis.summary?.trim() || null,
      confidence: analysis.confidence ?? null,
      priority: analysis.priority?.trim() || null,
      priorityConfidence: analysis.priorityConfidence ?? null,
      partialFallback: analysis.partialFallback ?? false,
      failedComponents: analysis.failedComponents ?? [],
      latency: analysis.latency,
      message: analysis.message ?? null
    };
    console.log('AI mapped result', mappedAnalysis);

    this.clearAiStageTimers();
    queueMicrotask(() => {
      this.aiAnalysis = {
        ...mappedAnalysis,
        summary: null,
        priority: null,
        priorityConfidence: null
      };
      this.aiStatusTone = mappedAnalysis.partialFallback ? 'warning' : 'info';
      this.aiStatusMessage = mappedAnalysis.partialFallback
        ? 'Some AI insights may be limited, but you can continue.'
        : '';

      if (this.aiSuggestedCategory && !this.manualCategoryOverride) {
        this.categoryControl?.setValue(this.aiSuggestedCategory, { emitEvent: false });
        this.showManualCategoryOverride = false;
        this.checkDuplicateWarning();
      } else if (!this.aiSuggestedCategory) {
        this.showManualCategoryOverride = true;
      }

      this.changeDetectorRef.detectChanges();
    });

    this.aiStageTimers.push(setTimeout(() => {
      if (!this.aiAnalysis) {
        return;
      }
      this.aiAnalysis = {
        ...this.aiAnalysis,
        summary: mappedAnalysis.summary
      };
      this.changeDetectorRef.detectChanges();
    }, 380 + Math.round(Math.random() * 260)));

    this.aiStageTimers.push(setTimeout(() => {
      if (!this.aiAnalysis) {
        return;
      }
      this.aiAnalysis = {
        ...this.aiAnalysis,
        priority: mappedAnalysis.priority,
        priorityConfidence: mappedAnalysis.priorityConfidence
      };
      if (mappedAnalysis.partialFallback) {
        this.aiStatusTone = 'warning';
        this.aiStatusMessage = 'Some AI insights may be limited, but you can continue.';
      }
      this.changeDetectorRef.detectChanges();
    }, 760 + Math.round(Math.random() * 420)));
  }

  private applyAiStageResult(analysis: ComplaintAiAnalysis, stage: 'category' | 'summary') {
    const current = this.aiAnalysis ?? {
      category: null,
      predictedCategory: null,
      summary: null,
      priority: null,
      priorityConfidence: null,
      confidence: null,
      modelAvailable: true,
      partialFallback: false,
      failedComponents: []
    };

    this.aiAnalysis = {
      ...current,
      category: stage === 'category' ? analysis.category : current.category,
      predictedCategory: stage === 'category' ? analysis.predictedCategory : current.predictedCategory,
      confidence: stage === 'category' ? analysis.confidence : current.confidence,
      summary: stage === 'summary' ? analysis.summary : current.summary,
      modelAvailable: true
    };

    if (stage === 'category' && this.aiSuggestedCategory && !this.manualCategoryOverride) {
      this.categoryControl?.setValue(this.aiSuggestedCategory, { emitEvent: false });
      this.showManualCategoryOverride = false;
      this.checkDuplicateWarning();
    }

    this.changeDetectorRef.detectChanges();
  }

  private resetAiAssistState() {
    this.activeAiRequestId = ++this.aiRequestSequence;
    this.aiAnalyzing = false;
    this.aiStatusMessage = '';
    this.aiStatusTone = 'info';
    this.aiCurrentStepIndex = 0;
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    this.clearAiStageTimers();
    if (!this.titleControl?.value?.trim() && !this.descriptionControl?.value?.trim()) {
      this.aiAnalysis = null;
      this.showManualCategoryOverride = false;
    }
    if (!this.manualCategoryOverride && !this.aiSuggestedCategory) {
      this.categoryControl?.setValue('', { emitEvent: false });
    }
  }

  private hasEnoughAiText(payload: { title: string; description: string; category: string | null }) {
    return payload.title.length >= this.titleMinLength && payload.description.length >= this.descriptionMinLength;
  }

  private clearAiSlowTimer() {
    if (this.aiSlowTimer) {
      clearTimeout(this.aiSlowTimer);
      this.aiSlowTimer = null;
    }
  }

  private clearAiHardStopTimer() {
    if (this.aiHardStopTimer) {
      clearTimeout(this.aiHardStopTimer);
      this.aiHardStopTimer = null;
    }
  }

  private clearAiProgressTimer() {
    if (this.aiProgressTimer) {
      clearTimeout(this.aiProgressTimer);
      this.aiProgressTimer = null;
    }
  }

  private clearAiStageTimers() {
    this.aiStageTimers.forEach((timer) => clearTimeout(timer));
    this.aiStageTimers = [];
  }

  private scheduleNextAiProgressStep() {
    this.clearAiProgressTimer();
    if (!this.aiAnalyzing) {
      return;
    }

    const delay = 850 + Math.round(Math.random() * 850);
    this.aiProgressTimer = setTimeout(() => {
      if (!this.aiAnalyzing) {
        return;
      }
      const nextIndex = Math.min(this.aiCurrentStepIndex + 1, this.aiLoadingSteps.length - 1);
      this.aiCurrentStepIndex = nextIndex;
      this.aiStatusMessage = this.aiLoadingSteps[nextIndex];
      this.changeDetectorRef.detectChanges();
      if (nextIndex < this.aiLoadingSteps.length - 1) {
        this.scheduleNextAiProgressStep();
      }
    }, delay);
  }

  private getAiErrorMessage(error: unknown) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'TimeoutError') {
      return 'AI is taking longer than expected. You can continue or reanalyze.';
    }

    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'AI unavailable. You can still submit complaint.';
    }

    return 'AI unavailable. You can still submit complaint.';
  }

  private forceAiFallback(message: string) {
    const staleRequestId = this.activeAiRequestId;
    this.activeAiRequestId = ++this.aiRequestSequence;
    this.aiAnalyzing = false;
    this.clearAiSlowTimer();
    this.clearAiHardStopTimer();
    this.clearAiProgressTimer();
    this.clearAiStageTimers();
    this.aiStatusTone = 'warning';
    this.aiStatusMessage = message;
    this.showManualCategoryOverride = true;
    this.aiAnalysis = {
      category: this.aiAnalysis?.category || this.categoryControl?.value || 'Other',
      predictedCategory: this.aiAnalysis?.predictedCategory || this.aiAnalysis?.category || this.categoryControl?.value || 'Other',
      summary: this.aiAnalysis?.summary || this.descriptionControl?.value?.trim() || 'AI analysis is limited right now. Please continue with the complaint details provided.',
      confidence: this.aiAnalysis?.confidence ?? 0,
      priority: this.aiAnalysis?.priority || 'Medium',
      priorityConfidence: this.aiAnalysis?.priorityConfidence ?? 0,
      modelAvailable: false,
      partialFallback: true,
      failedComponents: ['category', 'summary', 'priority'],
      message
    };
    console.warn('AI hard timeout fallback applied', {
      staleRequestId,
      activeRequestId: this.activeAiRequestId,
      message
    });
    this.changeDetectorRef.detectChanges();
  }

  private getLanguagePreference() {
    const languages = navigator.languages?.filter(Boolean) ?? [];
    const primaryLanguage = navigator.language ? [navigator.language] : [];
    const preference = [...languages, ...primaryLanguage, 'en'];

    return Array.from(new Set(preference)).join(',');
  }

  private getSearchLanguageLabel() {
    const primaryLanguage = navigator.languages?.find(Boolean) || navigator.language || 'your device language';
    return primaryLanguage;
  }

  private initializeMap() {
    if (typeof L === 'undefined') {
      this.locationMessage = 'Map could not be loaded. You can still use current location or manual coordinates.';
      return;
    }

    const container = this.mapContainer?.nativeElement;
    if (!container) {
      return;
    }

    this.destroyMap();
    container.innerHTML = '';
    delete (container as HTMLDivElement & { _leaflet_id?: number })._leaflet_id;

    const defaultLatitude = 20.5937;
    const defaultLongitude = 78.9629;

    this.map = L.map(container, {
      center: [defaultLatitude, defaultLongitude],
      zoom: 5,
      scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (event: any) => {
      const { lat, lng } = event.latlng;
      this.setCoordinates(lat, lng);
      this.setMarker(lat, lng);
      this.locationMessage = 'Location selected from map.';
      this.changeDetectorRef.detectChanges();
    });
  }

  private setCoordinates(latitude: number, longitude: number) {
    this.latitudeControl?.setValue(latitude.toFixed(6));
    this.longitudeControl?.setValue(longitude.toFixed(6));
    this.setMarker(latitude, longitude);
    this.checkDuplicateWarning();
  }

  private setMarker(latitude: number, longitude: number) {
    if (!this.map) {
      return;
    }

    if (!this.marker) {
      this.marker = L.marker([latitude, longitude]).addTo(this.map);
      return;
    }

    this.marker.setLatLng([latitude, longitude]);
  }

  private focusMap(latitude: number, longitude: number, zoom = 15) {
    if (!this.map) {
      return;
    }

    this.setMarker(latitude, longitude);
    this.map.setView([latitude, longitude], zoom);
  }

  private hasCompleteLocation(latitude: number | null, longitude: number | null) {
    return (latitude === null && longitude === null) || (latitude !== null && longitude !== null);
  }

  private hasValidCoordinateRange(latitude: number | null, longitude: number | null) {
    if (latitude === null && longitude === null) {
      return true;
    }

    return (
      latitude !== null &&
      longitude !== null &&
      !Number.isNaN(latitude) &&
      !Number.isNaN(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  }

  private getLocationErrorMessage(error: GeolocationPositionError) {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return 'Location access was denied. You can enter latitude and longitude manually.';
      case error.POSITION_UNAVAILABLE:
        return 'Current location is unavailable right now. Please try again or enter it manually.';
      case error.TIMEOUT:
        return 'Location request timed out. Please try again or enter it manually.';
      default:
        return 'Unable to fetch current location. You can still enter coordinates manually.';
    }
  }

  private destroyMap() {
    if (this.map) {
      this.map.off();
      this.map.remove();
      this.map = null;
    }

    this.marker = null;
  }

}

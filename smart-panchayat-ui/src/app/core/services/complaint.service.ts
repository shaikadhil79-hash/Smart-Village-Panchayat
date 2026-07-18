import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, EMPTY, map, merge, Observable, tap, timeout } from 'rxjs';
import { API_ENDPOINTS } from '../config/api.config';
import {
  ComplaintAiAnalysis,
  ComplaintAiAnalysisRequest,
  Complaint,
  ComplaintCreateRequest,
  ComplaintDuplicateInsight,
  ComplaintFilters,
  ComplaintHistoryItem,
  ComplaintIntelligenceSummary,
  ComplaintStatus,
  ComplaintStatusUpdateRequest,
  PageResponse
} from '../models/complaint.models';

@Injectable({ providedIn: 'root' })
export class ComplaintService {
  private readonly aiRequestTimeoutMs = 6000;
  private readonly baseUrl = API_ENDPOINTS.complaints;
  private readonly baseOrigin = API_ENDPOINTS.complaintOrigin;
  private readonly aiAnalyzeUrl = API_ENDPOINTS.aiAnalyze;
  private readonly allowedPriorities = new Set(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
  private readonly categoryMap: Record<string, string> = {
    WATER: 'WATER_SUPPLY',
    WATER_SUPPLY: 'WATER_SUPPLY',
    ROAD: 'ROAD_DAMAGE',
    ROAD_DAMAGE: 'ROAD_DAMAGE',
    STREET_LIGHT: 'STREET_LIGHT',
    STREETLIGHT: 'STREET_LIGHT',
    GARBAGE: 'GARBAGE',
    DRAINAGE: 'DRAINAGE',
    ELECTRICITY: 'ELECTRICITY_ISSUE',
    ELECTRICITY_ISSUE: 'ELECTRICITY_ISSUE',
    POWER: 'ELECTRICITY_ISSUE',
    POWER_CUT: 'ELECTRICITY_ISSUE',
    POWER_OUTAGE: 'ELECTRICITY_ISSUE',
    PUBLIC_SAFETY: 'PUBLIC_SAFETY',
    PUBLICSAFETY: 'PUBLIC_SAFETY',
    OTHER: 'OTHER'
  };

  constructor(private http: HttpClient) {}

  createComplaint(data: ComplaintCreateRequest, file: File | null) {
    const payload = this.sanitizeCreatePayload(data);
    console.log('FINAL PAYLOAD', payload);
    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

    if (file) {
      formData.append('image', file, file.name);
    }

    return this.http.post<Complaint>(this.baseUrl, formData).pipe(map((response) => this.normalizeComplaint(response)));
  }

  getById(id: number | string) {
    return this.http.get<Complaint>(`${this.baseUrl}/${id}`).pipe(map((response) => this.normalizeComplaint(response)));
  }

  getByCitizen(citizenId: number) {
    return this.http.get<Complaint[]>(`${this.baseUrl}/citizen/${citizenId}`).pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  getByCitizenAndStatus(citizenId: number, status: ComplaintStatus) {
    return this.http
      .get<Complaint[]>(`${this.baseUrl}/citizen/${citizenId}/status`, {
        params: new HttpParams().set('status', status)
      })
      .pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  updateStatus(id: number, payload: ComplaintStatusUpdateRequest, image?: File | null) {
    const formData = new FormData();
    formData.append('status', payload.status);

    if (payload.changedBy !== undefined && payload.changedBy !== null) {
      formData.append('changedBy', String(payload.changedBy));
    }

    if (payload.remarks) {
      formData.append('remarks', payload.remarks);
    }

    if (image) {
      formData.append('image', image, image.name);
    }

    return this.http.put(`${this.baseUrl}/${id}/status`, formData);
  }

  assignComplaint(id: number, officerId: number, changedBy?: number | null, remarks?: string | null) {
    let params = new HttpParams().set('officerId', officerId);

    if (changedBy !== undefined && changedBy !== null) {
      params = params.set('changedBy', changedBy);
    }

    if (remarks) {
      params = params.set('remarks', remarks);
    }

    return this.http.put(`${this.baseUrl}/${id}/assign`, null, { params });
  }

  escalateComplaint(id: number, changedBy?: number | null, remarks?: string | null) {
    let params = new HttpParams();

    if (changedBy !== undefined && changedBy !== null) {
      params = params.set('changedBy', changedBy);
    }

    if (remarks) {
      params = params.set('remarks', remarks);
    }

    return this.http.put(`${this.baseUrl}/${id}/escalate`, null, { params });
  }

  getAll(page = 0, size = 10) {
    return this.http
      .get<PageResponse<Complaint>>(`${this.baseUrl}`, {
        params: new HttpParams().set('page', page).set('size', size)
      })
      .pipe(map((response) => this.normalizePage(response)));
  }

  getByStatus(status: ComplaintStatus, page = 0, size = 10) {
    return this.http
      .get<PageResponse<Complaint>>(`${this.baseUrl}/status`, {
        params: new HttpParams().set('status', status).set('page', page).set('size', size)
      })
      .pipe(map((response) => this.normalizePage(response)));
  }

  getByWard(wardId: number) {
    return this.http.get<Complaint[]>(`${this.baseUrl}/ward/${wardId}`).pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  getByOfficer(officerId: number) {
    return this.http.get<Complaint[]>(`${this.baseUrl}/officer/${officerId}`).pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  getByVillage(villageId: number) {
    return this.http.get<Complaint[]>(`${this.baseUrl}/village/${villageId}`).pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  getNearby(lat: number, lon: number, radiusKm: number) {
    return this.http
      .get<Complaint[]>(`${this.baseUrl}/nearby`, {
        params: new HttpParams().set('lat', lat).set('lon', lon).set('radiusKm', radiusKm)
      })
      .pipe(map((response) => response.map((item) => this.normalizeComplaint(item))));
  }

  getIntelligenceSummary() {
    return this.http.get<ComplaintIntelligenceSummary>(`${this.baseUrl}/intelligence/summary`);
  }

  analyzeComplaint(payload: ComplaintAiAnalysisRequest) {
    const startedAt = Date.now();
    const requestPayload = this.buildAiRequestPayload(payload);

    console.log('AI request start', {
      url: this.aiAnalyzeUrl,
      titleLength: requestPayload.title?.length ?? 0,
      descriptionLength: requestPayload.description?.length ?? 0,
      category: requestPayload.category ?? null
    });

    return this.http.post<ComplaintAiAnalysis | string | null>(this.aiAnalyzeUrl, requestPayload).pipe(
      timeout(this.aiRequestTimeoutMs),
      tap({
        error: (error) => {
          console.error('AI /v1/analyze error received', {
            url: this.aiAnalyzeUrl,
            durationMs: Date.now() - startedAt,
            error
          });
        }
      }),
      map((response) => {
        console.log('AI /v1/analyze response received', {
          url: this.aiAnalyzeUrl,
          durationMs: Date.now() - startedAt
        });
        console.log('AI response received', response);
        const normalized = this.normalizeAiAnalysis(response);
        console.log('AI mapped result', normalized);
        return normalized;
      })
    );
  }

  analyzeComplaintStages(payload: ComplaintAiAnalysisRequest) {
    const requestPayload = this.buildAiRequestPayload(payload);
    const categoryUrl = this.aiAnalyzeUrl.replace(/\/analyze$/, '/categorize');
    const summaryUrl = this.aiAnalyzeUrl.replace(/\/analyze$/, '/summarize');

    const category$ = this.http.post<{ category?: string | null; confidence?: number | null }>(categoryUrl, requestPayload).pipe(
      timeout(3500),
      map((response) => ({
        stage: 'category' as const,
        analysis: this.normalizeAiAnalysis({
          category: response?.category ?? null,
          predictedCategory: response?.category ?? null,
          confidence: response?.confidence ?? null,
          modelAvailable: !!response?.category
        })
      })),
      catchError((error) => {
        console.warn('AI category stage error received', error);
        return EMPTY;
      })
    );

    const summary$ = this.http.post<{ summary?: string | null }>(summaryUrl, requestPayload).pipe(
      timeout(4500),
      map((response) => ({
        stage: 'summary' as const,
        analysis: this.normalizeAiAnalysis({
          summary: response?.summary ?? null,
          modelAvailable: !!response?.summary
        })
      })),
      catchError((error) => {
        console.warn('AI summary stage error received', error);
        return EMPTY;
      })
    );

    const complete$ = this.analyzeComplaint(payload).pipe(
      map((analysis) => ({
        stage: 'complete' as const,
        analysis
      }))
    );

    return merge(category$, summary$, complete$);
  }

  checkDuplicate(
    category: string,
    latitude?: number | null,
    longitude?: number | null,
    wardId?: number | null,
    radiusKm = 0.5,
    excludeComplaintId?: number | null,
    title?: string | null,
    description?: string | null,
    citizenId?: number | null
  ) {
    let params = new HttpParams().set('category', category).set('radiusKm', radiusKm);

    if (latitude !== undefined && latitude !== null) {
      params = params.set('lat', latitude);
    }

    if (longitude !== undefined && longitude !== null) {
      params = params.set('lon', longitude);
    }

    if (wardId !== undefined && wardId !== null) {
      params = params.set('wardId', wardId);
    }

    if (excludeComplaintId !== undefined && excludeComplaintId !== null) {
      params = params.set('excludeComplaintId', excludeComplaintId);
    }

    if (title) {
      params = params.set('title', title);
    }

    if (description) {
      params = params.set('description', description);
    }

    if (citizenId !== undefined && citizenId !== null) {
      params = params.set('citizenId', citizenId);
    }

    return this.http.get<ComplaintDuplicateInsight>(`${this.baseUrl}/duplicate-check`, { params });
  }

  getHistory(id: number) {
    return this.http.get<ComplaintHistoryItem[]>(`${this.baseUrl}/${id}/history`);
  }

  deactivate(id: number, actorId?: number | null) {
    let params = new HttpParams();

    if (actorId !== undefined && actorId !== null) {
      params = params.set('actorId', actorId);
    }

    return this.http.delete(`${this.baseUrl}/${id}`, { params });
  }

  getProtectedImage(url: string): Observable<Blob> {
    const resolvedUrl = this.resolveImageUrl(url);
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;

    return this.http.get(resolvedUrl, {
      headers,
      responseType: 'blob'
    });
  }

  resolveImageUrl(url: string) {
    if (!url) {
      return '';
    }

    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    return `${this.baseOrigin}${url.startsWith('/') ? url : `/${url}`}`;
  }

  loadForManagement(filters: ComplaintFilters) {
    if (filters.officerId) {
      return this.getByOfficer(filters.officerId);
    }

    if (filters.wardId) {
      return this.getByWard(filters.wardId);
    }

    if (filters.villageId) {
      return this.getByVillage(filters.villageId);
    }

    if (filters.status) {
      return this.getByStatus(filters.status, filters.page ?? 0, filters.size ?? 20).pipe(
        map((response) => response.content)
      );
    }

    return this.getAll(filters.page ?? 0, filters.size ?? 20).pipe(map((response) => response.content));
  }

  private normalizePage(response: PageResponse<Complaint> | Complaint[]) {
    if (Array.isArray(response)) {
      return {
        content: response.map((item) => this.normalizeComplaint(item)),
        totalElements: response.length,
        totalPages: 1,
        number: 0,
        size: response.length
      };
    }

    return {
      content: (response.content ?? []).map((item) => this.normalizeComplaint(item)),
      totalElements: response.totalElements ?? response.content?.length ?? 0,
      totalPages: response.totalPages ?? 1,
      number: response.number ?? 0,
      size: response.size ?? response.content?.length ?? 0
    };
  }

  private normalizeComplaint(response: Complaint) {
    return {
      ...response,
      priority: response?.priority?.toString().trim() || null,
      priorityConfidence: response?.priorityConfidence ?? null
    };
  }

  private normalizeAiAnalysis(response: ComplaintAiAnalysis | string | null): ComplaintAiAnalysis {
    if (!response) {
      return {
        category: null,
        predictedCategory: null,
        summary: null,
        confidence: null,
        priority: null,
        priorityConfidence: null,
        modelAvailable: false,
        partialFallback: false,
        failedComponents: ['category', 'summary', 'priority'],
        message: 'AI service returned no data.'
      };
    }

    if (typeof response === 'string') {
      const category = response.trim() || null;
      return {
        category,
        predictedCategory: category,
        summary: null,
        confidence: null,
        priority: null,
        priorityConfidence: null,
        modelAvailable: !!category,
        partialFallback: false,
        failedComponents: [],
        message: null
      };
    }

    const normalizedResponse = response as ComplaintAiAnalysis & {
      category?: string | null;
      confidence?: number | null;
      score?: number | null;
      summary?: string | null;
      priority?: string | null;
      priority_confidence?: number | null;
      priorityConfidence?: number | null;
      message?: string | null;
      partialFallback?: boolean;
      failedComponents?: string[];
      latency?: Record<string, number>;
    };
    const category = normalizedResponse?.category?.trim() || normalizedResponse?.predictedCategory?.trim() || null;
    const predictedCategory = normalizedResponse?.predictedCategory?.trim() || normalizedResponse?.category?.trim() || null;
    const summary = normalizedResponse?.summary?.trim() || null;
    const confidence = normalizedResponse?.confidence ?? normalizedResponse?.score ?? null;
    const priority = normalizedResponse?.priority?.trim() || null;
    const priorityConfidence = normalizedResponse?.priorityConfidence ?? normalizedResponse?.priority_confidence ?? null;
    return {
      ...response,
      category,
      predictedCategory,
      confidence,
      summary,
      priority,
      priorityConfidence,
      modelAvailable: normalizedResponse?.modelAvailable ?? !!(category || summary),
      partialFallback: normalizedResponse?.partialFallback ?? false,
      failedComponents: normalizedResponse?.failedComponents ?? [],
      latency: normalizedResponse?.latency ?? undefined,
      message: normalizedResponse?.message ?? null
    };
  }

  private buildAiRequestPayload(payload: ComplaintAiAnalysisRequest) {
    return {
      ...payload,
      text: [payload.title?.trim(), payload.description?.trim()]
        .filter(Boolean)
        .join('. ')
    };
  }

  private sanitizeCreatePayload(data: ComplaintCreateRequest) {
    const payload: Record<string, string | number> = {};

    const title = data.title?.trim();
    const description = data.description?.trim();
    const category = this.normalizeCategory(data.category);
    const priority = this.normalizePriority(data.priority);

    if (title) {
      payload['title'] = title;
    }
    if (description) {
      payload['description'] = description;
    }
    if (category) {
      payload['category'] = category;
    }
    if (priority) {
      payload['priority'] = priority;
    }
    if (typeof data.latitude === 'number' && !Number.isNaN(data.latitude)) {
      payload['latitude'] = data.latitude;
    }
    if (typeof data.longitude === 'number' && !Number.isNaN(data.longitude)) {
      payload['longitude'] = data.longitude;
    }
    if (typeof data.citizenId === 'number' && Number.isFinite(data.citizenId) && data.citizenId > 0) {
      payload['citizenId'] = data.citizenId;
    }

    return payload;
  }

  private normalizePriority(priority: ComplaintCreateRequest['priority']) {
    const normalized = priority?.toString().trim().toUpperCase() ?? '';
    return this.allowedPriorities.has(normalized) ? normalized : undefined;
  }

  private normalizeCategory(category: ComplaintCreateRequest['category']) {
    const normalized = category?.toString().trim().toUpperCase().replace(/\s+/g, '_') ?? '';
    return this.categoryMap[normalized];
  }
}

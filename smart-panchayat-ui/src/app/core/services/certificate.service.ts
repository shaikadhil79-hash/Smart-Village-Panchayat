import { HttpClient, HttpEvent, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { MonoTypeOperatorFunction } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_ENDPOINTS } from '../config/api.config';
import {
  BirthCertificateRequest,
  CertificateApplication,
  CertificateDashboardCounts,
  CertificateDocument,
  CertificateFullDetails,
  CertificateResubmitRequest,
  CertificateSearchParams,
  CommunityCertificateRequest,
  IncomeCertificateRequest
} from '../models/certificate.models';

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  private readonly baseUrl = API_ENDPOINTS.certificates;
  private readonly baseOrigin = API_ENDPOINTS.certificateOrigin;

  constructor(private http: HttpClient) {}

  applyBirthCertificate(payload: BirthCertificateRequest, files: Record<string, File | null>) {
    return this.postFormWithProgress(`${this.baseUrl}/birth`, payload, files);
  }

  applyIncomeCertificate(payload: IncomeCertificateRequest, files: Record<string, File | null>) {
    return this.postFormWithProgress(`${this.baseUrl}/income`, payload, files);
  }

  applyCommunityCertificate(payload: CommunityCertificateRequest, files: Record<string, File | null>) {
    return this.postFormWithProgress(`${this.baseUrl}/community`, payload, files);
  }

  getMyCertificates(userId: number | string) {
    return this.get<CertificateApplication[]>(`${this.baseUrl}/user/${userId}`);
  }

  getCertificateById(id: number) {
    return this.get<CertificateApplication>(`${this.baseUrl}/${id}`);
  }

  searchCertificates(params: CertificateSearchParams) {
    let queryParams = new HttpParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams = queryParams.set(key, String(value));
      }
    });

    return this.get<CertificateApplication[]>(`${this.baseUrl}/search`, { params: queryParams });
  }

  getFullCertificateDetails(id: number) {
    return this.get<CertificateFullDetails>(`${this.baseUrl}/${id}/full`);
  }

  getCertificateDetailsOnly(id: number) {
    return this.get(`${this.baseUrl}/${id}/details`);
  }

  getCertificateDocumentsOnly(id: number) {
    return this.get<CertificateDocument[]>(`${this.baseUrl}/${id}/documents`);
  }

  getOfficerAssignedCertificates(officerId: number | string) {
    return this.get<CertificateApplication[]>(`${this.baseUrl}/officer/${officerId}/assigned`);
  }

  getOfficerPendingCertificates(officerId: number | string) {
    return this.get<CertificateApplication[]>(`${this.baseUrl}/officer/${officerId}/pending`);
  }

  getManagerReviewCertificates(certificateType?: string) {
    let params = new HttpParams();

    if (certificateType) {
      params = params.set('certificateType', certificateType);
    }

    return this.get<CertificateApplication[]>(`${this.baseUrl}/manager/review`, { params });
  }

  managerReviewCertificate(id: number, managerId: number | string, verifierId: number | string, remarks?: string) {
    let params = new HttpParams().set('managerId', managerId);

    if (verifierId) {
      params = params.set('verifierId', verifierId);
    }

    if (remarks) {
      params = params.set('remarks', remarks);
    }

    return this.putText(`${this.baseUrl}/${id}/manager-review`, null, { params });
  }

  getVerifierAssignedCertificates(verifierId: number | string) {
    return this.get<CertificateApplication[]>(`${this.baseUrl}/verifier/${verifierId}/assigned`);
  }

  getVerifierPendingCertificates(verifierId: number | string) {
    return this.get<CertificateApplication[]>(`${this.baseUrl}/verifier/${verifierId}/pending`);
  }

  getDashboardCounts(params: { userId?: number | string; officerId?: number | string }) {
    let queryParams = new HttpParams();

    if (params.userId !== undefined) {
      queryParams = queryParams.set('userId', String(params.userId));
    }

    if (params.officerId !== undefined) {
      queryParams = queryParams.set('officerId', String(params.officerId));
    }

    return this.get<CertificateDashboardCounts>(`${this.baseUrl}/dashboard/counts`, {
      params: queryParams
    });
  }

  verifyCertificate(id: number, officerId: number | string, remarks: string) {
    return this.putText(
      `${this.baseUrl}/${id}/verify`,
      null,
      {
        params: new HttpParams().set('officerId', officerId).set('remarks', remarks)
      }
    );
  }

  getAdminReviewList(status?: string, certificateType?: string) {
    let params = new HttpParams();

    if (status) {
      params = params.set('status', status);
    }

    if (certificateType) {
      params = params.set('certificateType', certificateType);
    }

    return this.get<CertificateApplication[]>(`${this.baseUrl}/admin/review`, { params });
  }

  approveCertificate(id: number, adminId: number | string) {
    return this.putText(
      `${this.baseUrl}/${id}/approve`,
      null,
      { params: new HttpParams().set('adminId', adminId) }
    );
  }

  issueCertificate(id: number, adminId: number | string, signedCertificate: File) {
    const formData = new FormData();
    formData.append('adminId', String(adminId));
    if (signedCertificate) {
      formData.append('signedCertificate', signedCertificate, signedCertificate.name);
    }

    return this.putText(
      `${this.baseUrl}/${id}/issue`,
      formData,
      { headers: this.buildAuthHeaders() }
    );
  }

  downloadIssuedCertificate(id: number) {
    return this.http.get(`${this.baseUrl}/${id}/download`, {
      responseType: 'blob'
    });
  }

  rejectCertificate(id: number, adminId: number | string, reason: string) {
    return this.putText(
      `${this.baseUrl}/${id}/reject`,
      null,
      {
        params: new HttpParams().set('adminId', adminId).set('reason', reason)
      }
    );
  }

  resubmitCertificate(id: number, payload: CertificateResubmitRequest, files: Record<string, File | null>) {
    return this.put(`${this.baseUrl}/${id}/resubmit`, this.buildFormData(payload, files), {
      headers: this.buildAuthHeaders()
    });
  }

  resolveDownloadUrl(downloadUrl: string) {
    if (!downloadUrl) {
      return '';
    }

    if (/^https?:\/\//i.test(downloadUrl)) {
      return downloadUrl;
    }

    return `${this.baseOrigin}${downloadUrl.startsWith('/') ? downloadUrl : `/${downloadUrl}`}`;
  }

  getProtectedDocument(downloadUrl: string) {
    const resolvedUrl = this.resolveDownloadUrl(downloadUrl);
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : undefined;

    return this.http.get(resolvedUrl, {
      headers,
      responseType: 'blob' as 'json'
    }).pipe(this.handleError<any>()) as Observable<Blob>;
  }

  private buildFormData<T extends object>(fields: T, files: Record<string, File | null>) {
    const formData = new FormData();

    Object.entries(fields as Record<string, unknown>).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, String(value));
      }
    });

    Object.entries(files).forEach(([key, file]) => {
      if (file) {
        formData.append(key, file, file.name);
      }
    });

    return formData;
  }

  private postFormWithProgress<T extends object>(url: string, fields: T, files: Record<string, File | null>) {
    console.log('API CALL:', url);
    return this.http.post(url, this.buildFormData(fields, files), {
      headers: this.buildAuthHeaders(),
      reportProgress: true,
      observe: 'events'
    }).pipe(this.handleError()) as ReturnType<HttpClient['post']> as import('rxjs').Observable<HttpEvent<unknown>>;
  }

  private buildAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
  }

  private get<T>(url: string, options?: object): Observable<T> {
    console.log('API CALL:', url);
    return this.http.get<T>(url, this.withAuthHeaders(options)).pipe(this.handleError<T>());
  }

  private put<T>(url: string, body: unknown, options?: object): Observable<T> {
    console.log('API CALL:', url);
    return this.http.put<T>(url, body, this.withAuthHeaders(options)).pipe(this.handleError<T>());
  }

  private putText(url: string, body: unknown, options?: object): Observable<string> {
    console.log('API CALL:', url);
    return this.http.put(url, body, {
      ...this.withAuthHeaders(options),
      responseType: 'text'
    }).pipe(this.handleError<string>());
  }

  private withAuthHeaders(options?: object) {
    const authHeaders = this.buildAuthHeaders();
    if (!authHeaders) {
      return options;
    }

    const requestOptions = (options ?? {}) as { headers?: HttpHeaders | Record<string, string | string[]> };
    const existingHeaders = requestOptions.headers;

    if (existingHeaders instanceof HttpHeaders) {
      return {
        ...requestOptions,
        headers: existingHeaders.has('Authorization')
          ? existingHeaders
          : existingHeaders.set('Authorization', authHeaders.get('Authorization') ?? '')
      };
    }

    return {
      ...requestOptions,
      headers: {
        ...(existingHeaders ?? {}),
        Authorization: authHeaders.get('Authorization') ?? ''
      }
    };
  }

  private handleError<T>(): MonoTypeOperatorFunction<T> {
    return catchError((err: unknown) => {
      console.error('API ERROR:', err);
      return throwError(() => err);
    });
  }
}

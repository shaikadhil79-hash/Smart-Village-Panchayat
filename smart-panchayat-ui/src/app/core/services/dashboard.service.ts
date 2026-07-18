import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { API_ENDPOINTS } from '../config/api.config';
import { DashboardResponse } from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly baseUrl = API_ENDPOINTS.dashboard;
  private readonly summaryRefreshSubject = new Subject<void>();

  readonly summaryRefresh$ = this.summaryRefreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  getSummary() {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/summary`);
  }

  refreshSummary() {
    this.summaryRefreshSubject.next();
    return this.getSummary();
  }

  getCitizenDashboard(userId: number | string) {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/citizen/${userId}`);
  }

  getOfficerDashboard(officerId: number | string) {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/officer/${officerId}`);
  }

  getAdminDashboard() {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/admin`);
  }
}

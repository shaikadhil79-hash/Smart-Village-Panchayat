import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../config/api.config';
import { CanProfile, CanRecoveryResponse, CanRegistrationPayload } from '../models/can.models';

@Injectable({
  providedIn: 'root'
})
export class CanService {
  private readonly baseUrl = API_ENDPOINTS.can;

  constructor(private http: HttpClient) {}

  register(payload: CanRegistrationPayload) {
    return this.http.post<CanProfile>(`${this.baseUrl}/register`, payload);
  }

  getMyProfile() {
    return this.http.get<CanProfile>(`${this.baseUrl}/me`);
  }

  recover(aadhaarNumber: string) {
    return this.http.post<CanRecoveryResponse>(`${this.baseUrl}/recover`, { aadhaarNumber });
  }

  update(canNumber: string, payload: CanRegistrationPayload) {
    return this.http.put<CanProfile>(`${this.baseUrl}/${canNumber}`, payload);
  }
}

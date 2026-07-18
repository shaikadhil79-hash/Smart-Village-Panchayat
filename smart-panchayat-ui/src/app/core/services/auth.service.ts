import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../config/api.config';
import { SessionService } from './session.service';

export interface LoginResponse {
  token: string;
  userId: number;
  role?: string;
  wardId?: number;
}

export interface UserManagementPayload {
  username: string;
  phone: string;
  email: string;
  password: string;
  role?: string | null;
  stateId?: number | null;
  districtId?: number | null;
  panchayatId?: number | null;
  villageId?: number | null;
  wardId?: number | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface ManagedUser {
  id: number;
  name: string;
  phone: string;
  email: string;
  role: string;
  stateId?: number | null;
  districtId?: number | null;
  panchayatId?: number | null;
  villageId?: number | null;
  wardId?: number | null;
  stateName?: string | null;
  districtName?: string | null;
  panchayatName?: string | null;
  villageName?: string | null;
  wardName?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = API_ENDPOINTS.auth;

  constructor(
    private http: HttpClient,
    private readonly session: SessionService
  ) {}

  login(data: { phoneOrEmail: string; password: string }) {
    return this.http.post<LoginResponse>(`${this.baseUrl}/users/login`, data);
  }

  isAuthenticated() {
    return this.session.isAuthenticated();
  }

  register(data: UserManagementPayload) {
    return this.http.post(`${this.baseUrl}/users/register`, data);
  }

  createCitizen(data: UserManagementPayload) {
    return this.register(data);
  }

  createOfficer(data: UserManagementPayload) {
    return this.http.post<ManagedUser>(`${this.baseUrl}/users/officer`, data);
  }

  createHierarchyUser(data: UserManagementPayload) {
    return this.http.post<ManagedUser>(`${this.baseUrl}/users/hierarchy`, data);
  }

  getAllUsers() {
    return this.http.get<ManagedUser[]>(`${this.baseUrl}/users`);
  }

  getUserById(id: number | string) {
    return this.http.get<ManagedUser>(`${this.baseUrl}/users/${id}`);
  }

  getCurrentRole() {
    return (localStorage.getItem('role') || '').trim().toUpperCase();
  }

  deleteUser(id: number) {
    return this.http.delete(`${this.baseUrl}/users/${id}`, { responseType: 'text' });
  }
}

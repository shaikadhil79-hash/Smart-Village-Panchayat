import { Injectable } from '@angular/core';

export type RawUserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'PANCHAYAT_ADMIN'
  | 'MANAGER'
  | 'VERIFIER'
  | 'COLLECTOR'
  | 'SERVICE'
  | 'WORKER'
  | 'STAFF'
  | 'VOLUNTEER'
  | 'OFFICER'
  | 'USER'
  | 'CITIZEN';

export type UserRole = 'CITIZEN' | 'WORKER' | 'REVIEWER' | 'ADMIN';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private readonly explicitLoginKey = 'authExplicitLogin';
  private readonly citizenRoles: RawUserRole[] = ['USER', 'CITIZEN'];
  private readonly workerRoles: RawUserRole[] = ['WORKER', 'SERVICE', 'COLLECTOR', 'STAFF', 'VOLUNTEER', 'OFFICER'];
  private readonly reviewerRoles: RawUserRole[] = ['MANAGER', 'VERIFIER'];
  private readonly adminRoles: RawUserRole[] = ['ADMIN', 'PANCHAYAT_ADMIN', 'SUPER_ADMIN'];
  private readonly hierarchyManagerRoles: RawUserRole[] = ['SUPER_ADMIN', 'ADMIN', 'PANCHAYAT_ADMIN', 'MANAGER'];

  get token() {
    return localStorage.getItem('token') ?? '';
  }

  get hasExplicitLogin() {
    return localStorage.getItem(this.explicitLoginKey) === 'true';
  }

  markExplicitLogin() {
    localStorage.setItem(this.explicitLoginKey, 'true');
  }

  isAuthenticated() {
    return Boolean(this.token && this.userId && this.hasExplicitLogin && this.hasValidToken());
  }

  get rawRole(): RawUserRole {
    const storedRole = (localStorage.getItem('role') ?? '').toUpperCase() as RawUserRole;
    return storedRole || 'CITIZEN';
  }

  get role(): UserRole {
    if (this.adminRoles.includes(this.rawRole)) {
      return 'ADMIN';
    }

    if (this.reviewerRoles.includes(this.rawRole)) {
      return 'REVIEWER';
    }

    if (this.workerRoles.includes(this.rawRole)) {
      return 'WORKER';
    }

    return 'CITIZEN';
  }

  get userId() {
    return Number(localStorage.getItem('userId') ?? 0);
  }

  get wardId() {
    const value = localStorage.getItem('wardId');
    return value ? Number(value) : null;
  }

  get isCitizenGroup() {
    return this.role === 'CITIZEN';
  }

  get isWorkerGroup() {
    return this.role === 'WORKER';
  }

  get isReviewerGroup() {
    return this.role === 'REVIEWER';
  }

  get isAdminGroup() {
    return this.role === 'ADMIN';
  }

  get canManageUsers() {
    return this.hierarchyManagerRoles.includes(this.rawRole);
  }

  get canUseSuperAdminControls() {
    return this.rawRole === 'SUPER_ADMIN';
  }

  get roleLabel() {
    const labels: Record<RawUserRole, string> = {
      SUPER_ADMIN: 'Super Admin',
      ADMIN: 'Admin',
      PANCHAYAT_ADMIN: 'Panchayat Admin',
      MANAGER: 'Manager',
      VERIFIER: 'Verifier',
      COLLECTOR: 'Collector',
      SERVICE: 'Service',
      WORKER: 'Worker',
      STAFF: 'Staff',
      VOLUNTEER: 'Volunteer',
      OFFICER: 'Officer',
      USER: 'User',
      CITIZEN: 'Citizen'
    };

    return labels[this.rawRole] ?? this.rawRole;
  }

  get userLabel() {
    return (
      localStorage.getItem('name') ||
      localStorage.getItem('userName') ||
      (this.isAdminGroup
        ? 'Administrator'
        : this.isReviewerGroup
          ? 'Reviewer'
          : this.isWorkerGroup
            ? 'Officer'
            : 'Citizen')
    );
  }

  get complaintHomeRoute() {
    return this.isCitizenGroup
      ? '/complaints/citizen'
      : this.isWorkerGroup
        ? '/complaints/officer'
        : this.isReviewerGroup
          ? '/complaints/reviewer'
          : '/complaints/admin';
  }

  get certificateHomeRoute() {
    return this.isCitizenGroup
      ? '/certificates/my-applications'
      : this.isWorkerGroup
        ? '/certificates/officer'
        : this.isReviewerGroup
          ? '/certificates/reviewer'
          : '/certificates/admin';
  }

  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('wardId');
    localStorage.removeItem('name');
    localStorage.removeItem('userName');
    localStorage.removeItem(this.explicitLoginKey);
  }

  private hasValidToken() {
    const tokenParts = this.token.split('.');

    if (tokenParts.length !== 3) {
      return false;
    }

    try {
      const payload = JSON.parse(this.decodeBase64Url(tokenParts[1])) as { exp?: number };
      return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  private decodeBase64Url(value: string) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    return atob(padded);
  }
}

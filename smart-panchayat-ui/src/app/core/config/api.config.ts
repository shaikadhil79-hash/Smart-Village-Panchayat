import { environment } from '../../../environments/environment';

export const API_ENDPOINTS = {
  auth: environment.api.auth,
  complaints: environment.api.complaints,
  complaintOrigin: environment.api.complaintOrigin,
  certificates: environment.api.certificates,
  certificateOrigin: environment.api.certificateOrigin,
  dashboard: environment.api.dashboard,
  announcements: environment.api.announcements,
  notifications: environment.api.notifications,
  can: environment.api.can,
  aiAnalyze: `${environment.api.aiServiceBaseUrl}${environment.api.aiAnalyzePath}`
};

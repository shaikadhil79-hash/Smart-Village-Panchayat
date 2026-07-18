export const environment = {
  production: false,
  api: {
    auth: 'http://localhost:8082/api',
    complaints: '/complaint-api/api/complaints',
    complaintOrigin: 'http://localhost:8080',
    certificates: '/api/certificates',
    certificateOrigin: '/api',
    dashboard: '/api/dashboard',
    announcements: '/announcement-api/api/announcements',
    notifications: '/api/notifications',
    can: '/can-api/api/can',
    aiServiceBaseUrl: 'http://127.0.0.1:8000',
    aiAnalyzePath: '/v1/analyze'
  }
};

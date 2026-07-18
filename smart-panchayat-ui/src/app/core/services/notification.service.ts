import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api.config';

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly baseUrl = API_ENDPOINTS.notifications;

  constructor(private readonly http: HttpClient) {}

  getUnreadCount() {
    return this.http
      .get<{ unreadCount: number }>(`${this.baseUrl}/me/unread-count`)
      .pipe(map((response) => response.unreadCount ?? 0));
  }

  getMyNotifications() {
    return this.http.get<NotificationItem[]>(`${this.baseUrl}/me`);
  }

  markAllAsRead() {
    return this.http.put<void>(`${this.baseUrl}/me/read-all`, {});
  }
}

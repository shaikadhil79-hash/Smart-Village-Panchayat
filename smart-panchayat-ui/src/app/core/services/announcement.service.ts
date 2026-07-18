import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_ENDPOINTS } from '../config/api.config';
import { AnnouncementAudience, AnnouncementItem, AnnouncementRequest } from '../models/announcement.models';

@Injectable({
  providedIn: 'root'
})
export class AnnouncementService {
  private readonly baseUrl = API_ENDPOINTS.announcements;

  constructor(private http: HttpClient) {}

  getAnnouncements(audience: AnnouncementAudience) {
    const params = new HttpParams().set('audience', audience);
    return this.http.get<AnnouncementItem[]>(this.baseUrl, { params });
  }

  getAllAnnouncements() {
    return this.http.get<AnnouncementItem[]>(`${this.baseUrl}/manage`);
  }

  createAnnouncement(payload: AnnouncementRequest) {
    return this.http.post<AnnouncementItem>(this.baseUrl, payload);
  }

  updateAnnouncement(id: number, payload: AnnouncementRequest) {
    return this.http.put<AnnouncementItem>(`${this.baseUrl}/${id}`, payload);
  }

  deleteAnnouncement(id: number, actorId: number) {
    const params = new HttpParams().set('actorId', actorId);
    return this.http.delete(`${this.baseUrl}/${id}`, { params });
  }
}

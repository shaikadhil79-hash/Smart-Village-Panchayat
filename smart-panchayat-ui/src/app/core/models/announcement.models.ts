export type AnnouncementAudience = 'ALL' | 'CITIZEN' | 'WORKER' | 'REVIEWER' | 'ADMIN';

export interface AnnouncementItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  content?: string | null;
  audience: AnnouncementAudience;
  active: boolean;
  createdBy?: number | null;
  publishedDate: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AnnouncementRequest {
  title: string;
  category: string;
  summary: string;
  content?: string;
  audience: AnnouncementAudience;
  publishedDate?: string;
  actorId: number;
}

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'RAISED'
  | 'VERIFIED'
  | 'APPROVED'
  | 'ISSUED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'ESCALATED'
  | 'SLA_BREACHED'
  | 'REJECTED';

export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
export type ComplaintCategory =
  | 'WATER_SUPPLY'
  | 'ROAD_DAMAGE'
  | 'STREET_LIGHT'
  | 'GARBAGE'
  | 'DRAINAGE'
  | 'ELECTRICITY_ISSUE'
  | 'PUBLIC_SAFETY'
  | 'OTHER'
  | string;

export interface Complaint {
  id: number;
  title: string;
  description: string;
  text?: string | null;
  summary?: string | null;
  imageUrl?: string | null;
  resolutionImageUrl?: string | null;
  category?: string | null;
  categorySource?: 'USER' | 'AI' | string | null;
  aiPredictedCategory?: string | null;
  aiConfidence?: number | null;
  aiSummary?: string | null;
  aiModel?: string | null;
  aiProcessedAt?: string | null;
  priority?: ComplaintPriority | null;
  priorityConfidence?: number | null;
  status: ComplaintStatus;
  wardId?: number | null;
  wardName?: string | null;
  villageId?: number | null;
  villageName?: string | null;
  panchayatName?: string | null;
  districtName?: string | null;
  duplicate?: boolean | null;
  citizenId: number;
  assignedOfficerId?: number | null;
  reviewedById?: number | null;
  assignedById?: number | null;
  closedById?: number | null;
  escalatedById?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  slaDeadline?: string | null;
  resolvedAt?: string | null;
  escalatedAt?: string | null;
  canAssign?: boolean | null;
  canChangeStatus?: boolean | null;
  blockReason?: string | null;
}

export interface ComplaintHistoryItem {
  id: number;
  complaintId: number;
  oldStatus?: ComplaintStatus | null;
  newStatus: ComplaintStatus;
  changedAt: string;
  changedBy?: number | null;
  remarks?: string | null;
}

export interface ComplaintCreateRequest {
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  latitude?: number | null;
  longitude?: number | null;
  citizenId: number;
}

export interface ComplaintAiAnalysisRequest {
  title: string;
  description: string;
  category?: string | null;
}

export interface ComplaintAiAnalysis {
  category?: string | null;
  predictedCategory?: string | null;
  confidence?: number | null;
  summary?: string | null;
  priority?: string | null;
  priorityConfidence?: number | null;
  model?: string | null;
  modelAvailable: boolean;
  partialFallback?: boolean;
  failedComponents?: string[];
  latency?: Record<string, number>;
  message?: string | null;
}

export interface ComplaintStatusUpdateRequest {
  status: ComplaintStatus;
  changedBy?: number | null;
  remarks?: string | null;
}

export interface ComplaintFilters {
  status?: ComplaintStatus | '';
  wardId?: number | null;
  officerId?: number | null;
  villageId?: number | null;
  page?: number;
  size?: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
}

export interface ComplaintWardInsight {
  wardId?: number | null;
  wardName?: string | null;
  count: number;
}

export interface ComplaintIntelligenceSummary {
  totalActiveComplaints: number;
  slaBreachedCount: number;
  overdueOpenCount: number;
  hotspotWard?: ComplaintWardInsight | null;
  complaintsByWard: ComplaintWardInsight[];
}

export interface ComplaintDuplicateInsight {
  duplicateLikely: boolean;
  category?: string | null;
  radiusKm?: number | null;
  wardId?: number | null;
  wardName?: string | null;
  nearbyMatchCount: number;
  nearbyMatches: Complaint[];
}

export const COMPLAINT_STATUS_OPTIONS: ComplaintStatus[] = [
  'SUBMITTED',
  'IN_REVIEW',
  'RAISED',
  'VERIFIED',
  'APPROVED',
  'ISSUED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'ESCALATED',
  'SLA_BREACHED',
  'REJECTED'
];

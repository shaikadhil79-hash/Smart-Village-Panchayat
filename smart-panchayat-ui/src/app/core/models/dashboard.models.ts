import { CertificateApplication, CertificateDashboardCounts } from './certificate.models';
import { Complaint } from './complaint.models';

export interface DashboardComplaintCounts {
  total: number;
  raised: number;
  progress: number;
  resolved: number;
}

export interface DashboardChartItem {
  label: string;
  value: number;
}

export interface DashboardResponse {
  complaintCounts: DashboardComplaintCounts;
  activeCases?: number;
  slaBreached?: number;
  certificateCounts: CertificateDashboardCounts;
  totalCertificates?: number;
  pendingCertificates?: number;
  verifiedCertificates?: number;
  approvedCertificates?: number;
  issuedCertificates?: number;
  recentComplaints: Complaint[];
  recentCertificates: CertificateApplication[];
  complaintsPerWard: DashboardChartItem[];
  complaintStatusDistribution: DashboardChartItem[];
  certificateStatusDistribution?: DashboardChartItem[];
  wardStats?: DashboardChartItem[];
  statusDistribution?: DashboardChartItem[];
}

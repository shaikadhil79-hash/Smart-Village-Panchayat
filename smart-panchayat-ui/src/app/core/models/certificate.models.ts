export type CertificateType = 'BIRTH' | 'INCOME' | 'COMMUNITY';
export type CertificateStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'VERIFIED'
  | 'APPROVED'
  | 'ISSUED'
  | 'REJECTED'
  | 'PENDING'
  | 'MANAGER_REVIEWED';

export interface CertificateApplication {
  id: number;
  userId: string;
  applicantName: string;
  aadhaarNumber: string;
  certificateType: CertificateType;
  wardId?: number | null;
  villageId?: number | null;
  assignedOfficerId?: string | null;
  managerReviewedBy?: string | null;
  approvedBy?: string | null;
  managerReviewRemarks?: string | null;
  verificationRemarks?: string | null;
  rejectionReason?: string | null;
  status: CertificateStatus;
  appliedDate?: string | null;
  managerReviewedDate?: string | null;
  verifiedDate?: string | null;
  approvedDate?: string | null;
  certificateNumber?: string | null;
  certificateUrl?: string | null;
}

export interface CertificateDetailField {
  id: number;
  applicationId: number;
  fieldKey: string;
  fieldValue: string;
}

export interface CertificateDocument {
  documentType: string;
  fileUrl: string;
  downloadUrl: string;
}

export interface CertificateFullDetails {
  application: CertificateApplication;
  details: CertificateDetailField[];
  documents: CertificateDocument[];
  statusHistory?: CertificateWorkflowHistory[];
}

export interface CertificateWorkflowHistory {
  id: number;
  applicationId: number;
  oldStatus: CertificateStatus;
  newStatus: CertificateStatus;
  changedAt: string;
  changedBy?: number | null;
  remarks?: string | null;
}

export interface CertificateDashboardCounts {
  total: number;
  pending: number;
  verified: number;
  approved: number;
  issued: number;
  rejected: number;
}

export interface CertificateSearchParams {
  status?: CertificateStatus | '';
  certificateType?: CertificateType | '';
  userId?: number | string | null;
  officerId?: number | string | null;
}

export interface BirthCertificateRequest {
  userId: string;
  applicantName: string;
  aadhaarNumber: string;
  stateOfOccurrence: string;
  primaryLanguage: string;
  secondaryLanguage: string;
  reportingDate: string;
  dateOfBirth: string;
  confirmDateOfBirth: string;
  timeOfBirth: string;
  gender: string;
  childIdType: string;
  childNotNamed: string;
  childFirstName: string;
  childMiddleName: string;
  childLastName: string;
  confirmChildFirstName: string;
  confirmChildMiddleName: string;
  confirmChildLastName: string;
  fatherFirstName: string;
  fatherMiddleName: string;
  fatherLastName: string;
  fatherMobileNumber: string;
  fatherEmail: string;
  fatherAadhaarNumber: string;
  motherFirstName: string;
  motherMiddleName: string;
  motherLastName: string;
  motherMobileNumber: string;
  motherEmail: string;
  motherAadhaarNumber: string;
  parentsAddressState: string;
  parentsAddressDistrict: string;
  parentsAddressTaluk: string;
  parentsAddressVillage: string;
  parentsAddressStreetName: string;
  parentsAddressBuildingNumber: string;
  parentsAddressPinCode: string;
  permanentAddressSameAsBirth: string;
  permanentAddressState: string;
  permanentAddressDistrict: string;
  permanentAddressTaluk: string;
  permanentAddressVillage: string;
  permanentAddressStreetName: string;
  permanentAddressBuildingNumber: string;
  permanentAddressPinCode: string;
  placeOfBirth: string;
  birthPlaceSameAsParentsAddress: string;
  birthPlaceState: string;
  birthPlaceDistrict: string;
  birthPlaceTaluk: string;
  birthPlaceVillage: string;
  registrationUnit: string;
  hospitalName: string;
  motherResidenceSameAsParentsAddress: string;
  motherResidenceState: string;
  motherResidenceDistrict: string;
  motherResidenceTaluk: string;
  motherResidenceVillage: string;
  fatherReligion: string;
  fatherEducation: string;
  fatherOccupation: string;
  motherReligion: string;
  motherEducation: string;
  motherOccupation: string;
  motherAgeAtMarriage: number;
  motherAgeAtBirth: number;
  childrenBornAlive: number;
  deliveryAttentionType: string;
  deliveryMethod: string;
  birthWeight: number;
  pregnancyDurationWeeks: number;
  certificateLanguage: string;
  declarationAccepted: string;
}

export interface IncomeCertificateRequest {
  userId: string;
  applicantName: string;
  aadhaarNumber: string;
  appellation: string;
  gender: string;
  relationship: string;
  fatherOrGuardianName: string;
  motherName: string;
  religion: string;
  community: string;
  occupation: string;
  dateOfBirth: string;
  maritalStatus: string;
  currentState: string;
  currentDistrict: string;
  currentTaluk: string;
  currentRevenueVillage: string;
  currentStreetName: string;
  currentBuildingNumber: string;
  currentPinCode: string;
  permanentAddressSameAsCurrent: string;
  permanentState: string;
  permanentDistrict: string;
  permanentTaluk: string;
  permanentRevenueVillage: string;
  permanentStreetName: string;
  permanentBuildingNumber: string;
  permanentPinCode: string;
  phoneNumber: string;
  mobileNumber: string;
  email: string;
  totalFamilyMembers: number;
  familyMembersJson: string;
  sourceOfIncome: string;
  otherIncomeSource: string;
  monthlyIncome: number;
  annualIncome: number;
  grandTotal: number;
}

export interface CommunityCertificateRequest {
  userId: string;
  applicantName: string;
  aadhaarNumber: string;
  appellation: string;
  relationship: string;
  fatherOrGuardianName: string;
  motherName: string;
  dateOfBirth: string;
  maritalStatus: string;
  occupation: string;
  currentState: string;
  currentDistrict: string;
  currentTaluk: string;
  currentRevenueVillage: string;
  currentStreetName: string;
  currentBuildingNumber: string;
  currentPinCode: string;
  permanentAddressSameAsCurrent: string;
  permanentState: string;
  permanentDistrict: string;
  permanentTaluk: string;
  permanentRevenueVillage: string;
  permanentStreetName: string;
  permanentBuildingNumber: string;
  permanentPinCode: string;
  phoneNumber: string;
  mobileNumber: string;
  email: string;
  fatherCommunity: string;
  fatherCaste: string;
  motherCommunity: string;
  motherCaste: string;
  requestedCommunity: string;
  requestedCaste: string;
}

export interface CertificateResubmitRequest {
  userId: string;
  applicantName?: string;
  aadhaarNumber?: string;
}

export const CERTIFICATE_TYPES: CertificateType[] = ['BIRTH', 'INCOME', 'COMMUNITY'];
export const CERTIFICATE_STATUS_OPTIONS: CertificateStatus[] = [
  'SUBMITTED',
  'IN_REVIEW',
  'VERIFIED',
  'APPROVED',
  'ISSUED',
  'REJECTED'
];

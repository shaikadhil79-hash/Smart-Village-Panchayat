import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpEventType } from '@angular/common/http';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  CertificateApplication,
  CertificateDocument,
  CertificateStatus,
  CertificateType
} from '../../../core/models/certificate.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { LanguageService } from '../../../core/services/language.service';
import { MasterService } from '../../../core/services/master.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

const CERTIFICATE_TEXT = {
  title: { en: 'Citizen Certificates', ta: 'குடிமக்கள் சான்றிதழ்கள்', hi: 'नागरिक प्रमाणपत्र' },
  subtitle: {
    en: 'Apply for certificates, track application status, download uploaded proofs, and resubmit rejected requests.',
    ta: 'சான்றிதழ்களுக்கு விண்ணப்பிக்கவும், நிலையை கண்காணிக்கவும், ஆவணங்களை பதிவிறக்கவும், நிராகரிக்கப்பட்ட விண்ணப்பங்களை மீண்டும் சமர்ப்பிக்கவும்.',
    hi: 'प्रमाणपत्रों के लिए आवेदन करें, स्थिति ट्रैक करें, दस्तावेज़ डाउनलोड करें और अस्वीकृत अनुरोध दोबारा जमा करें।'
  },
  certificateOverview: { en: 'Certificate Overview', ta: 'சான்றிதழ் பார்வை', hi: 'प्रमाणपत्र अवलोकन' },
  total: { en: 'Total', ta: 'மொத்தம்', hi: 'कुल' },
  pending: { en: 'Pending', ta: 'நிலுவையில்', hi: 'लंबित' },
  verified: { en: 'Verified', ta: 'சரிபார்க்கப்பட்டது', hi: 'सत्यापित' },
  approved: { en: 'Approved', ta: 'அனுமதிக்கப்பட்டது', hi: 'स्वीकृत' },
  applyForCertificate: { en: 'Apply for Certificate', ta: 'சான்றிதழுக்கு விண்ணப்பிக்கவும்', hi: 'प्रमाणपत्र के लिए आवेदन करें' },
  submitApplication: { en: 'Submit Application', ta: 'விண்ணப்பத்தை சமர்ப்பிக்கவும்', hi: 'आवेदन जमा करें' },
  submittingApplication: { en: 'Submitting Application...', ta: 'விண்ணப்பம் சமர்ப்பிக்கப்படுகிறது...', hi: 'आवेदन जमा हो रहा है...' },
  myApplications: { en: 'My Applications', ta: 'என் விண்ணப்பங்கள்', hi: 'मेरे आवेदन' },
  loadingCertificates: { en: 'Loading certificates...', ta: 'சான்றிதழ்கள் ஏற்றப்படுகிறது...', hi: 'प्रमाणपत्र लोड हो रहे हैं...' },
  noCertificates: { en: 'No certificate applications found.', ta: 'சான்றிதழ் விண்ணப்பங்கள் இல்லை.', hi: 'कोई प्रमाणपत्र आवेदन नहीं मिला।' },
  type: { en: 'Type', ta: 'வகை', hi: 'प्रकार' },
  status: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  applicant: { en: 'Applicant', ta: 'விண்ணப்பதாரர்', hi: 'आवेदक' },
  progress: { en: 'Certificate Application Progress', ta: 'சான்றிதழ் விண்ணப்ப முன்னேற்றம்', hi: 'प्रमाणपत्र आवेदन प्रगति' },
  application: { en: 'Application', ta: 'விண்ணப்பம்', hi: 'आवेदन' },
  details: { en: 'Details', ta: 'விவரங்கள்', hi: 'विवरण' },
  documents: { en: 'Documents', ta: 'ஆவணங்கள்', hi: 'दस्तावेज़' },
  resubmit: { en: 'Resubmit Application', ta: 'விண்ணப்பத்தை மீண்டும் சமர்ப்பிக்கவும்', hi: 'आवेदन दोबारा जमा करें' },
  resubmitting: { en: 'Resubmitting...', ta: 'மீண்டும் சமர்ப்பிக்கப்படுகிறது...', hi: 'फिर से जमा हो रहा है...' },
  download: { en: 'Download', ta: 'பதிவிறக்கவும்', hi: 'डाउनलोड' },
  issuedCertificate: { en: 'Issued certificate', ta: 'வழங்கப்பட்ட சான்றிதழ்', hi: 'जारी प्रमाणपत्र' },
  downloadIssuedCertificate: { en: 'Download Issued Certificate', ta: 'வழங்கப்பட்ட சான்றிதழை பதிவிறக்கவும்', hi: 'जारी प्रमाणपत्र डाउनलोड करें' },
  refreshCertificateOverview: { en: 'Refresh certificate overview', ta: 'சான்றிதழ் பார்வையை புதுப்பிக்கவும்', hi: 'प्रमाणपत्र अवलोकन रीफ्रेश करें' },
  refreshMyCertificates: { en: 'Refresh my certificates', ta: 'என் சான்றிதழ்களை புதுப்பிக்கவும்', hi: 'मेरे प्रमाणपत्र रीफ्रेश करें' },
  completeRequired: {
    en: 'Please complete all required fields before submitting the application.',
    ta: 'விண்ணப்பத்தை சமர்ப்பிக்கும் முன் தேவையான அனைத்து புலங்களையும் நிரப்பவும்.',
    hi: 'आवेदन जमा करने से पहले सभी आवश्यक फ़ील्ड भरें।'
  },
  birthRequiresFiles: {
    en: 'Birth certificate submission requires both Hospital Report and Address Proof files.',
    ta: 'பிறப்பு சான்றிதழ் விண்ணப்பத்திற்கு மருத்துவமனை அறிக்கை மற்றும் முகவரி சான்று இரண்டும் தேவை.',
    hi: 'जन्म प्रमाणपत्र आवेदन के लिए हॉस्पिटल रिपोर्ट और पता प्रमाण दोनों आवश्यक हैं।'
  },
  preparingUpload: { en: 'Preparing upload...', ta: 'பதிவேற்றம் தயாராகிறது...', hi: 'अपलोड की तैयारी...' },
  uploadingApplication: { en: 'Uploading application...', ta: 'விண்ணப்பம் பதிவேற்றப்படுகிறது...', hi: 'आवेदन अपलोड हो रहा है...' },
  uploadCompleteWaiting: { en: 'Upload complete. Waiting for server confirmation...', ta: 'பதிவேற்றம் முடிந்தது. சர்வர் உறுதிப்படுத்தலை காத்திருக்கிறது...', hi: 'अपलोड पूरा हुआ। सर्वर पुष्टि की प्रतीक्षा में...' },
  uploadingFiles: { en: 'Uploading files...', ta: 'கோப்புகள் பதிவேற்றப்படுகிறது...', hi: 'फ़ाइलें अपलोड हो रही हैं...' },
  submitSuccess: { en: 'Certificate application submitted successfully.', ta: 'சான்றிதழ் விண்ணப்பம் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.', hi: 'प्रमाणपत्र आवेदन सफलतापूर्वक जमा हुआ।' },
  submitError: { en: 'Unable to submit the certificate application.', ta: 'சான்றிதழ் விண்ணப்பத்தை சமர்ப்பிக்க முடியவில்லை.', hi: 'प्रमाणपत्र आवेदन जमा नहीं हो सका।' },
  loadError: { en: 'Unable to load certificate applications.', ta: 'சான்றிதழ் விண்ணப்பங்களை ஏற்ற முடியவில்லை.', hi: 'प्रमाणपत्र आवेदन लोड नहीं हो सके।' },
  loadDetailError: { en: 'Unable to load certificate details.', ta: 'சான்றிதழ் விவரங்களை ஏற்ற முடியவில்லை.', hi: 'प्रमाणपत्र विवरण लोड नहीं हो सके।' },
  resubmitSuccess: { en: 'Certificate application resubmitted.', ta: 'சான்றிதழ் விண்ணப்பம் மீண்டும் சமர்ப்பிக்கப்பட்டது.', hi: 'प्रमाणपत्र आवेदन फिर से जमा किया गया।' },
  resubmitError: { en: 'Unable to resubmit the certificate application.', ta: 'சான்றிதழ் விண்ணப்பத்தை மீண்டும் சமர்ப்பிக்க முடியவில்லை.', hi: 'प्रमाणपत्र आवेदन दोबारा जमा नहीं हो सका।' },
  downloadDocumentError: { en: 'Unable to download the document.', ta: 'ஆவணத்தை பதிவிறக்க முடியவில்லை.', hi: 'दस्तावेज़ डाउनलोड नहीं हो सका।' },
  downloadIssuedError: { en: 'Unable to download the issued certificate.', ta: 'வழங்கப்பட்ட சான்றிதழை பதிவிறக்க முடியவில்லை.', hi: 'जारी प्रमाणपत्र डाउनलोड नहीं हो सका।' },
  submitted: { en: 'Submitted', ta: 'சமர்ப்பித்தது', hi: 'जमा किया' },
  reviewCompleted: { en: 'Review Completed', ta: 'மதிப்பாய்வு முடிந்தது', hi: 'समीक्षा पूर्ण' },
  inReview: { en: 'In Review', ta: 'மதிப்பாய்வில்', hi: 'समीक्षा में' },
  rejected: { en: 'Rejected', ta: 'நிராகரிக்கப்பட்டது', hi: 'अस्वीकृत' },
  awaitingUpdate: { en: 'Awaiting update', ta: 'புதுப்பிப்புக்காக காத்திருக்கிறது', hi: 'अपडेट की प्रतीक्षा में' }
} as const;

const INCOME_SOURCE_OPTIONS = ['Agriculture and Allied', 'Salary', 'Business', 'Rent', 'Others'] as const;
const APPELLATION_OPTIONS = ['Mr', 'Mrs', 'Ms', 'Mx'] as const;
const RELATIONSHIP_OPTIONS = ['Self', 'Son', 'Daughter', 'Wife', 'Husband', 'Guardian'] as const;
const GENDER_OPTIONS = ['Male', 'Female', 'Transgender'] as const;
const RELIGION_OPTIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Other'] as const;
const COMMUNITY_OPTIONS = ['BC', 'MBC', 'SC', 'ST', 'OC', 'Other'] as const;
const OCCUPATION_OPTIONS = ['Agriculture', 'Private', 'Government', 'Business', 'Daily Wage', 'Student', 'Other'] as const;
const MARITAL_STATUS_OPTIONS = ['Single', 'Married', 'Widowed', 'Divorced', 'Separated'] as const;
const FAMILY_RELATIONSHIP_OPTIONS = ['Self', 'Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'] as const;
const FAMILY_PROFESSION_OPTIONS = ['Agriculture', 'Private', 'Government', 'Business', 'Daily Wage', 'Homemaker', 'Student', 'Other'] as const;
const LANGUAGE_OPTIONS = ['English', 'Tamil', 'Hindi'] as const;
const CHILD_ID_OPTIONS = ['Aadhaar', 'EID', 'Not Available'] as const;
const EDUCATION_OPTIONS = ['Illiterate', 'Primary', 'Secondary', 'Higher Secondary', 'Graduate', 'Post Graduate', 'Other'] as const;
const PLACE_OF_BIRTH_OPTIONS = ['House', 'Hospital/Institution', 'Other'] as const;
const DELIVERY_ATTENTION_OPTIONS = ['Institutional', 'Doctor', 'Nurse / Midwife', 'Relative', 'Other'] as const;
const DELIVERY_METHOD_OPTIONS = ['Normal', 'Caesarean', 'Forceps / Vacuum', 'Other'] as const;
const CERTIFICATE_LANGUAGE_OPTIONS = ['English', 'Tamil', 'Hindi'] as const;

type LocationOption = { id: number; name: string };

@Component({
  selector: 'app-certificate-citizen',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './certificate-citizen.component.html',
  styleUrl: './certificate-citizen.component.css'
})
export class CertificateCitizenComponent implements OnInit {
  certificateTypes: CertificateType[] = ['BIRTH', 'INCOME', 'COMMUNITY'];
  selectedType: CertificateType = 'BIRTH';
  certificates: any[] = [];
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedCertificate: any = null;
  loading = false;
  submitting = false;
  resubmitting = false;
  submitProgress = 0;
  submitStage = '';
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  counts = { total: 0, pending: 0, verified: 0, approved: 0, rejected: 0 };
  formFiles: Record<string, File | null> = {
    hospitalReport: null,
    addressProof: null,
    incomeProof: null,
    photo: null,
    communityProof: null,
    ageProof: null,
    selfDeclaration: null
  };
  resubmitFiles: Record<string, File | null> = {
    hospitalReport: null,
    addressProof: null,
    incomeProof: null,
    photo: null,
    communityProof: null,
    ageProof: null,
    selfDeclaration: null
  };

  readonly birthForm;
  readonly incomeForm;
  readonly communityForm;
  readonly resubmitForm;
  readonly appellationOptions = APPELLATION_OPTIONS;
  readonly relationshipOptions = RELATIONSHIP_OPTIONS;
  readonly genderOptions = GENDER_OPTIONS;
  readonly religionOptions = RELIGION_OPTIONS;
  readonly communityOptions = COMMUNITY_OPTIONS;
  readonly occupationOptions = OCCUPATION_OPTIONS;
  readonly maritalStatusOptions = MARITAL_STATUS_OPTIONS;
  readonly incomeSourceOptions = INCOME_SOURCE_OPTIONS;
  readonly familyRelationshipOptions = FAMILY_RELATIONSHIP_OPTIONS;
  readonly familyProfessionOptions = FAMILY_PROFESSION_OPTIONS;
  readonly languageOptions = LANGUAGE_OPTIONS;
  readonly childIdOptions = CHILD_ID_OPTIONS;
  readonly educationOptions = EDUCATION_OPTIONS;
  readonly placeOfBirthOptions = PLACE_OF_BIRTH_OPTIONS;
  readonly deliveryAttentionOptions = DELIVERY_ATTENTION_OPTIONS;
  readonly deliveryMethodOptions = DELIVERY_METHOD_OPTIONS;
  readonly certificateLanguageOptions = CERTIFICATE_LANGUAGE_OPTIONS;
  states: LocationOption[] = [];
  currentDistricts: LocationOption[] = [];
  currentPanchayats: LocationOption[] = [];
  currentVillages: LocationOption[] = [];
  permanentDistricts: LocationOption[] = [];
  permanentPanchayats: LocationOption[] = [];
  permanentVillages: LocationOption[] = [];
  communityCurrentDistricts: LocationOption[] = [];
  communityCurrentPanchayats: LocationOption[] = [];
  communityCurrentVillages: LocationOption[] = [];
  communityPermanentDistricts: LocationOption[] = [];
  communityPermanentPanchayats: LocationOption[] = [];
  communityPermanentVillages: LocationOption[] = [];
  birthParentDistricts: LocationOption[] = [];
  birthParentPanchayats: LocationOption[] = [];
  birthParentVillages: LocationOption[] = [];
  birthPermanentDistricts: LocationOption[] = [];
  birthPermanentPanchayats: LocationOption[] = [];
  birthPermanentVillages: LocationOption[] = [];
  birthPlaceDistricts: LocationOption[] = [];
  birthPlacePanchayats: LocationOption[] = [];
  birthPlaceVillages: LocationOption[] = [];
  motherResidenceDistricts: LocationOption[] = [];
  motherResidencePanchayats: LocationOption[] = [];
  motherResidenceVillages: LocationOption[] = [];

  constructor(
    private fb: FormBuilder,
    private certificateService: CertificateService,
    private session: SessionService,
    private apiMessage: ApiMessageService,
    private masterService: MasterService,
    public language: LanguageService,
    private readonly feedback: UiFeedbackService,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.birthForm = this.fb.group({
      applicantName: ['', Validators.required],
      aadhaarNumber: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(12)]],
      stateOfOccurrence: [null as number | null, Validators.required],
      primaryLanguage: ['English', Validators.required],
      secondaryLanguage: ['Tamil', Validators.required],
      reportingDate: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      confirmDateOfBirth: ['', Validators.required],
      timeOfBirth: ['', Validators.required],
      gender: ['', Validators.required],
      childIdType: ['Not Available', Validators.required],
      childNotNamed: [false],
      childFirstName: ['', Validators.required],
      childMiddleName: [''],
      childLastName: [''],
      confirmChildFirstName: ['', Validators.required],
      confirmChildMiddleName: [''],
      confirmChildLastName: [''],
      fatherFirstName: ['', Validators.required],
      fatherMiddleName: [''],
      fatherLastName: [''],
      fatherMobileNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      fatherEmail: ['', [Validators.email]],
      fatherAadhaarNumber: ['', [Validators.minLength(12), Validators.maxLength(12)]],
      motherFirstName: ['', Validators.required],
      motherMiddleName: [''],
      motherLastName: [''],
      motherMobileNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      motherEmail: ['', [Validators.email]],
      motherAadhaarNumber: ['', [Validators.minLength(12), Validators.maxLength(12)]],
      parentsAddressState: [null as number | null, Validators.required],
      parentsAddressDistrict: [null as number | null, Validators.required],
      parentsAddressTaluk: [null as number | null, Validators.required],
      parentsAddressVillage: [null as number | null, Validators.required],
      parentsAddressStreetName: ['', Validators.required],
      parentsAddressBuildingNumber: ['', Validators.required],
      parentsAddressPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      permanentAddressSameAsBirth: [true],
      permanentAddressState: [null as number | null, Validators.required],
      permanentAddressDistrict: [null as number | null, Validators.required],
      permanentAddressTaluk: [null as number | null, Validators.required],
      permanentAddressVillage: [null as number | null, Validators.required],
      permanentAddressStreetName: ['', Validators.required],
      permanentAddressBuildingNumber: ['', Validators.required],
      permanentAddressPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      placeOfBirth: ['Hospital/Institution', Validators.required],
      birthPlaceSameAsParentsAddress: [false],
      birthPlaceState: [null as number | null, Validators.required],
      birthPlaceDistrict: [null as number | null, Validators.required],
      birthPlaceTaluk: [null as number | null, Validators.required],
      birthPlaceVillage: [null as number | null, Validators.required],
      registrationUnit: ['', Validators.required],
      hospitalName: ['', Validators.required],
      motherResidenceSameAsParentsAddress: [true],
      motherResidenceState: [null as number | null, Validators.required],
      motherResidenceDistrict: [null as number | null, Validators.required],
      motherResidenceTaluk: [null as number | null, Validators.required],
      motherResidenceVillage: [null as number | null, Validators.required],
      fatherReligion: ['', Validators.required],
      fatherEducation: ['', Validators.required],
      fatherOccupation: ['', Validators.required],
      motherReligion: ['', Validators.required],
      motherEducation: ['', Validators.required],
      motherOccupation: ['', Validators.required],
      motherAgeAtMarriage: [null as number | null, [Validators.required, Validators.min(0)]],
      motherAgeAtBirth: [null as number | null, [Validators.required, Validators.min(0)]],
      childrenBornAlive: [null as number | null, [Validators.required, Validators.min(0)]],
      deliveryAttentionType: ['', Validators.required],
      deliveryMethod: ['', Validators.required],
      birthWeight: [null as number | null, [Validators.required, Validators.min(0)]],
      pregnancyDurationWeeks: [null as number | null, [Validators.required, Validators.min(0)]],
      certificateLanguage: ['English', Validators.required],
      declarationAccepted: [false, Validators.requiredTrue]
    });

    this.incomeForm = this.fb.group({
      applicantName: ['', Validators.required],
      aadhaarNumber: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(12)]],
      appellation: ['Mr', Validators.required],
      gender: ['', Validators.required],
      relationship: ['Self', Validators.required],
      fatherOrGuardianName: ['', Validators.required],
      motherName: ['', Validators.required],
      religion: ['', Validators.required],
      community: ['', Validators.required],
      occupation: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      currentState: [null as number | null, Validators.required],
      currentDistrict: [null as number | null, Validators.required],
      currentTaluk: [null as number | null, Validators.required],
      currentRevenueVillage: [null as number | null, Validators.required],
      currentStreetName: ['', Validators.required],
      currentBuildingNumber: ['', Validators.required],
      currentPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      permanentAddressSameAsCurrent: [true],
      permanentState: [null as number | null, Validators.required],
      permanentDistrict: [null as number | null, Validators.required],
      permanentTaluk: [null as number | null, Validators.required],
      permanentRevenueVillage: [null as number | null, Validators.required],
      permanentStreetName: ['', Validators.required],
      permanentBuildingNumber: ['', Validators.required],
      permanentPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      phoneNumber: [''],
      mobileNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.email]],
      totalFamilyMembers: [1, [Validators.required, Validators.min(1)]],
      familyMembers: this.fb.array([this.createFamilyMemberGroup()]),
      sourceOfIncome: this.fb.group({
        agricultureAndAllied: [false],
        salary: [false],
        business: [false],
        rent: [false],
        others: [false]
      }),
      otherIncomeSource: [''],
      monthlyIncome: [null as number | null, [Validators.required, Validators.min(0)]],
      annualIncome: [null as number | null, [Validators.required, Validators.min(0)]],
      grandTotal: [null as number | null, [Validators.required, Validators.min(0)]]
    });

    this.communityForm = this.fb.group({
      applicantName: ['', Validators.required],
      aadhaarNumber: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(12)]],
      appellation: ['Mr', Validators.required],
      relationship: ['Self', Validators.required],
      fatherOrGuardianName: ['', Validators.required],
      motherName: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      occupation: ['', Validators.required],
      currentState: [null as number | null, Validators.required],
      currentDistrict: [null as number | null, Validators.required],
      currentTaluk: [null as number | null, Validators.required],
      currentRevenueVillage: [null as number | null, Validators.required],
      currentStreetName: ['', Validators.required],
      currentBuildingNumber: ['', Validators.required],
      currentPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      permanentAddressSameAsCurrent: [true],
      permanentState: [null as number | null, Validators.required],
      permanentDistrict: [null as number | null, Validators.required],
      permanentTaluk: [null as number | null, Validators.required],
      permanentRevenueVillage: [null as number | null, Validators.required],
      permanentStreetName: ['', Validators.required],
      permanentBuildingNumber: ['', Validators.required],
      permanentPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      phoneNumber: [''],
      mobileNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.email]],
      fatherCommunity: ['', Validators.required],
      fatherCaste: ['', Validators.required],
      motherCommunity: ['', Validators.required],
      motherCaste: ['', Validators.required],
      requestedCommunity: ['', Validators.required],
      requestedCaste: ['', Validators.required]
    });

    this.resubmitForm = this.fb.group({
      applicantName: [''],
      aadhaarNumber: ['']
    });

    this.incomeForm.get('permanentAddressSameAsCurrent')?.valueChanges.subscribe((same) => {
      this.syncPermanentAddress(Boolean(same));
    });
    this.birthForm.get('permanentAddressSameAsBirth')?.valueChanges.subscribe((same) => {
      this.syncBirthPermanentAddress(Boolean(same));
    });
    this.birthForm.get('birthPlaceSameAsParentsAddress')?.valueChanges.subscribe((same) => {
      this.syncBirthPlaceAddress(Boolean(same));
    });
    this.birthForm.get('motherResidenceSameAsParentsAddress')?.valueChanges.subscribe((same) => {
      this.syncMotherResidence(Boolean(same));
    });
    this.communityForm.get('permanentAddressSameAsCurrent')?.valueChanges.subscribe((same) => {
      this.syncCommunityPermanentAddress(Boolean(same));
    });
  }

  ngOnInit() {
    this.loadStates();
  }

  refreshCertificates() {
    this.loadCertificates();
    this.loadCounts();
  }

  loadCertificates() {
    this.loading = true;
    this.certificateService.getMyCertificates(this.session.userId).subscribe({
      next: (certificates) => {
        this.certificates = certificates;
        const nextId =
          this.selectedId != null && certificates.some((item) => item.id === this.selectedId)
            ? Number(this.selectedId)
            : certificates[0]?.id;
        if (nextId) {
          this.selectCertificate(nextId);
        } else if (!certificates.length) {
          this.selectedCertificate = null;
          this.selectedId = null;
          this.selectedRowId = null;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('loadError'));
      }
    });
  }

  loadCounts() {
    this.certificateService.getDashboardCounts({ userId: this.session.userId }).subscribe({
      next: (counts) => {
        this.counts = counts;
      }
    });
  }

  get currentForm() {
    return this.selectedType === 'BIRTH'
      ? this.birthForm
      : this.selectedType === 'INCOME'
        ? this.incomeForm
        : this.communityForm;
  }

  get familyMembers() {
    return this.incomeForm.get('familyMembers') as FormArray;
  }

  onFileChange(event: Event, field: string, target: 'form' | 'resubmit' = 'form') {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (target === 'resubmit') {
      this.resubmitFiles[field] = file;
      return;
    }
    this.formFiles[field] = file;
  }

  submitApplication() {
    if (this.currentForm.invalid) {
      this.currentForm.markAllAsTouched();
      this.messageTone = 'error';
      this.message = this.t('completeRequired');
      this.feedback.warning('Please fill all required fields');
      return;
    }

    if (this.selectedType === 'BIRTH') {
      if (!this.formFiles['hospitalReport'] || !this.formFiles['addressProof']) {
        this.messageTone = 'error';
        this.message = this.t('birthRequiresFiles');
        this.feedback.warning('Please fill all required fields');
        return;
      }
    } else if (this.selectedType === 'COMMUNITY') {
      if (!this.formFiles['photo']
        || !this.formFiles['addressProof']
        || !this.formFiles['communityProof']
        || !this.formFiles['selfDeclaration']) {
        this.messageTone = 'error';
        this.message = this.t('completeRequired');
        return;
      }
    }

    this.submitting = true;
    this.submitProgress = 0;
    this.submitStage = this.t('preparingUpload');
    this.message = '';

    const commonPayload = {
      userId: String(this.session.userId)
    };

    const request =
      this.selectedType === 'BIRTH'
        ? this.certificateService.applyBirthCertificate(
            this.buildBirthPayload(commonPayload.userId),
            {
              hospitalReport: this.formFiles['hospitalReport'],
              addressProof: this.formFiles['addressProof']
            }
          )
        : this.selectedType === 'INCOME'
          ? this.certificateService.applyIncomeCertificate(
              this.buildIncomePayload(commonPayload.userId),
              {
                incomeProof: this.formFiles['incomeProof'],
                photo: this.formFiles['photo']
              }
            )
          : this.certificateService.applyCommunityCertificate(
              this.buildCommunityPayload(commonPayload.userId),
              {
                photo: this.formFiles['photo'],
                addressProof: this.formFiles['addressProof'],
                communityProof: this.formFiles['communityProof'],
                selfDeclaration: this.formFiles['selfDeclaration']
              }
            );

    request.subscribe({
      next: (event) => {
        if (event.type === HttpEventType.Sent) {
          this.submitStage = this.t('uploadingApplication');
          return;
        }

        if (event.type === HttpEventType.UploadProgress) {
          const total = event.total ?? 0;
          this.submitProgress = total > 0 ? Math.round((event.loaded / total) * 100) : this.submitProgress;
          this.submitStage =
            this.submitProgress >= 100
              ? this.t('uploadCompleteWaiting')
              : `${this.t('uploadingFiles')} ${this.submitProgress}%`;
          return;
        }

        if (event.type === HttpEventType.Response) {
          this.submitting = false;
          this.submitProgress = 100;
          this.submitStage = '';
          this.messageTone = 'success';
          this.message = this.apiMessage.getSuccessMessage(
            event.body,
            this.t('submitSuccess')
          );
          this.feedback.success(this.message || 'Application submitted successfully');
          if (this.selectedType === 'INCOME') {
            this.resetIncomeForm();
          } else if (this.selectedType === 'BIRTH') {
            this.resetBirthForm();
          } else {
            this.resetCommunityForm();
          }
          Object.keys(this.formFiles).forEach((key) => (this.formFiles[key] = null));
          this.loadCertificates();
          this.loadCounts();
        }
      },
      error: (error) => {
        this.submitting = false;
        this.submitProgress = 0;
        this.submitStage = '';
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('submitError'));
        this.feedback.error(this.message || 'Something went wrong. Try again');
      }
    });
  }

  addFamilyMember() {
    this.familyMembers.push(this.createFamilyMemberGroup());
    this.incomeForm.patchValue({ totalFamilyMembers: this.familyMembers.length });
  }

  onCurrentStateChange() {
    const stateId = this.incomeForm.get('currentState')?.value as number | null;
    this.incomeForm.patchValue(
      {
        currentDistrict: null,
        currentTaluk: null,
        currentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.currentDistricts = [];
    this.currentPanchayats = [];
    this.currentVillages = [];
    if (!stateId) {
      return;
    }
    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        this.currentDistricts = response ?? [];
        if (this.incomeForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncPermanentAddress(true);
        }
      }
    });
  }

  onBirthParentsStateChange() {
    this.onLocationStateChange('parentsAddress', this.birthParentDistricts, this.birthParentPanchayats, this.birthParentVillages);
  }

  onBirthParentsDistrictChange() {
    this.onLocationDistrictChange('parentsAddress', this.birthParentPanchayats, this.birthParentVillages);
  }

  onBirthParentsTalukChange() {
    this.onLocationTalukChange('parentsAddress', this.birthParentVillages);
  }

  onBirthPermanentStateChange() {
    this.onLocationStateChange('permanentAddress', this.birthPermanentDistricts, this.birthPermanentPanchayats, this.birthPermanentVillages, this.birthForm);
  }

  onBirthPermanentDistrictChange() {
    this.onLocationDistrictChange('permanentAddress', this.birthPermanentPanchayats, this.birthPermanentVillages, this.birthForm);
  }

  onBirthPermanentTalukChange() {
    this.onLocationTalukChange('permanentAddress', this.birthPermanentVillages, this.birthForm);
  }

  onBirthPlaceStateChange() {
    this.onLocationStateChange('birthPlace', this.birthPlaceDistricts, this.birthPlacePanchayats, this.birthPlaceVillages, this.birthForm);
  }

  onBirthPlaceDistrictChange() {
    this.onLocationDistrictChange('birthPlace', this.birthPlacePanchayats, this.birthPlaceVillages, this.birthForm);
  }

  onBirthPlaceTalukChange() {
    this.onLocationTalukChange('birthPlace', this.birthPlaceVillages, this.birthForm);
  }

  onMotherResidenceStateChange() {
    this.onLocationStateChange('motherResidence', this.motherResidenceDistricts, this.motherResidencePanchayats, this.motherResidenceVillages, this.birthForm);
  }

  onMotherResidenceDistrictChange() {
    this.onLocationDistrictChange('motherResidence', this.motherResidencePanchayats, this.motherResidenceVillages, this.birthForm);
  }

  onMotherResidenceTalukChange() {
    this.onLocationTalukChange('motherResidence', this.motherResidenceVillages, this.birthForm);
  }

  onCurrentDistrictChange() {
    const districtId = this.incomeForm.get('currentDistrict')?.value as number | null;
    this.incomeForm.patchValue(
      {
        currentTaluk: null,
        currentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.currentPanchayats = [];
    this.currentVillages = [];
    if (!districtId) {
      return;
    }
    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        this.currentPanchayats = response ?? [];
        if (this.incomeForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncPermanentAddress(true);
        }
      }
    });
  }

  onCurrentTalukChange() {
    const panchayatId = this.incomeForm.get('currentTaluk')?.value as number | null;
    this.incomeForm.patchValue({ currentRevenueVillage: null }, { emitEvent: false });
    this.currentVillages = [];
    if (!panchayatId) {
      return;
    }
    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        this.currentVillages = response ?? [];
        if (this.incomeForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncPermanentAddress(true);
        }
      }
    });
  }

  onPermanentStateChange() {
    const stateId = this.incomeForm.get('permanentState')?.value as number | null;
    this.incomeForm.patchValue(
      {
        permanentDistrict: null,
        permanentTaluk: null,
        permanentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.permanentDistricts = [];
    this.permanentPanchayats = [];
    this.permanentVillages = [];
    if (!stateId) {
      return;
    }
    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        this.permanentDistricts = response ?? [];
      }
    });
  }

  onPermanentDistrictChange() {
    const districtId = this.incomeForm.get('permanentDistrict')?.value as number | null;
    this.incomeForm.patchValue(
      {
        permanentTaluk: null,
        permanentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.permanentPanchayats = [];
    this.permanentVillages = [];
    if (!districtId) {
      return;
    }
    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        this.permanentPanchayats = response ?? [];
      }
    });
  }

  onPermanentTalukChange() {
    const panchayatId = this.incomeForm.get('permanentTaluk')?.value as number | null;
    this.incomeForm.patchValue({ permanentRevenueVillage: null }, { emitEvent: false });
    this.permanentVillages = [];
    if (!panchayatId) {
      return;
    }
    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        this.permanentVillages = response ?? [];
      }
    });
  }

  onCommunityCurrentStateChange() {
    const stateId = this.communityForm.get('currentState')?.value as number | null;
    this.communityForm.patchValue(
      {
        currentDistrict: null,
        currentTaluk: null,
        currentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.communityCurrentDistricts = [];
    this.communityCurrentPanchayats = [];
    this.communityCurrentVillages = [];
    if (!stateId) {
      return;
    }
    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        this.communityCurrentDistricts = response ?? [];
        if (this.communityForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncCommunityPermanentAddress(true);
        }
      }
    });
  }

  onCommunityCurrentDistrictChange() {
    const districtId = this.communityForm.get('currentDistrict')?.value as number | null;
    this.communityForm.patchValue(
      {
        currentTaluk: null,
        currentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.communityCurrentPanchayats = [];
    this.communityCurrentVillages = [];
    if (!districtId) {
      return;
    }
    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        this.communityCurrentPanchayats = response ?? [];
        if (this.communityForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncCommunityPermanentAddress(true);
        }
      }
    });
  }

  onCommunityCurrentTalukChange() {
    const panchayatId = this.communityForm.get('currentTaluk')?.value as number | null;
    this.communityForm.patchValue({ currentRevenueVillage: null }, { emitEvent: false });
    this.communityCurrentVillages = [];
    if (!panchayatId) {
      return;
    }
    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        this.communityCurrentVillages = response ?? [];
        if (this.communityForm.get('permanentAddressSameAsCurrent')?.value) {
          this.syncCommunityPermanentAddress(true);
        }
      }
    });
  }

  onCommunityPermanentStateChange() {
    const stateId = this.communityForm.get('permanentState')?.value as number | null;
    this.communityForm.patchValue(
      {
        permanentDistrict: null,
        permanentTaluk: null,
        permanentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.communityPermanentDistricts = [];
    this.communityPermanentPanchayats = [];
    this.communityPermanentVillages = [];
    if (!stateId) {
      return;
    }
    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        this.communityPermanentDistricts = response ?? [];
      }
    });
  }

  onCommunityPermanentDistrictChange() {
    const districtId = this.communityForm.get('permanentDistrict')?.value as number | null;
    this.communityForm.patchValue(
      {
        permanentTaluk: null,
        permanentRevenueVillage: null
      },
      { emitEvent: false }
    );
    this.communityPermanentPanchayats = [];
    this.communityPermanentVillages = [];
    if (!districtId) {
      return;
    }
    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        this.communityPermanentPanchayats = response ?? [];
      }
    });
  }

  onCommunityPermanentTalukChange() {
    const panchayatId = this.communityForm.get('permanentTaluk')?.value as number | null;
    this.communityForm.patchValue({ permanentRevenueVillage: null }, { emitEvent: false });
    this.communityPermanentVillages = [];
    if (!panchayatId) {
      return;
    }
    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        this.communityPermanentVillages = response ?? [];
      }
    });
  }

  removeFamilyMember(index: number) {
    if (this.familyMembers.length === 1) {
      this.familyMembers.at(0).reset({
        name: '',
        age: null,
        relationship: '',
        sex: '',
        profession: '',
        monthlyIncome: null,
        annualIncome: null
      });
    } else {
      this.familyMembers.removeAt(index);
    }
    this.incomeForm.patchValue({ totalFamilyMembers: this.familyMembers.length });
  }

  selectCertificate(id: number) {
    this.certificateService.getFullCertificateDetails(id).subscribe({
      next: (details) => {
        this.selectedId = id;
        this.selectedRowId = id;
        this.selectedCertificate = details;
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('loadDetailError'));
      }
    });
  }

  selectRow(row: any, index?: number) {
    this.selectedRowId = row?.id ?? index ?? null;
    if (row?.id != null) {
      this.selectCertificate(row.id);
    }
  }

  resubmitSelected() {
    const application = this.selectedCertificate?.application;
    if (!application || application.status !== 'REJECTED') {
      return;
    }

    this.resubmitting = true;
    this.certificateService
      .resubmitCertificate(
        application.id,
        {
          userId: String(this.session.userId),
          applicantName: this.resubmitForm.value.applicantName || undefined,
          aadhaarNumber: this.resubmitForm.value.aadhaarNumber || undefined
        },
        this.resubmitFiles
      )
      .subscribe({
        next: (response) => {
          this.resubmitting = false;
          this.messageTone = 'success';
          this.message = this.apiMessage.getSuccessMessage(response, this.t('resubmitSuccess'));
          this.feedback.success(this.message || 'Application submitted successfully');
          this.resubmitForm.reset();
          Object.keys(this.resubmitFiles).forEach((key) => (this.resubmitFiles[key] = null));
          this.loadCertificates();
          this.selectCertificate(application.id);
          this.loadCounts();
        },
        error: (error) => {
          this.resubmitting = false;
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, this.t('resubmitError'));
          this.feedback.error(this.message || 'Something went wrong. Try again');
        }
      });
  }

  getStatusClass(status: CertificateStatus) {
    switch (status) {
      case 'VERIFIED':
        return 'status-verified';
      case 'APPROVED':
      case 'ISSUED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  }

  get selectedCertificateTitle() {
    return this.selectedCertificate?.application?.applicantName || '';
  }

  formatStatus(status: string) {
    const statusMap: Record<string, string> = {
      PENDING: this.t('pending'),
      VERIFIED: this.t('verified'),
      APPROVED: this.t('approved'),
      ISSUED: 'Issued',
      REJECTED: this.t('rejected')
    };
    return statusMap[status] ?? status.replace(/_/g, ' ');
  }

  formatCertificateType(type: string) {
    const labels = {
      BIRTH: { en: 'Birth', ta: 'பிறப்பு', hi: 'जन्म' },
      INCOME: { en: 'Income', ta: 'வருமானம்', hi: 'आय' },
      COMMUNITY: { en: 'Community', ta: 'சமூகம்', hi: 'समुदाय' }
    } as const;

    const label = labels[type as keyof typeof labels];
    return label ? label[this.language.currentLanguage] : type;
  }

  fieldLabel(key: string) {
    const labels: Record<string, { en: string; ta: string; hi: string }> = {
      applicantName: { en: 'Applicant Name', ta: 'விண்ணப்பதாரர் பெயர்', hi: 'आवेदक का नाम' },
      aadhaarNumber: { en: 'Aadhaar Number', ta: 'ஆதார் எண்', hi: 'आधार संख्या' },
      childName: { en: 'Child Name', ta: 'குழந்தையின் பெயர்', hi: 'बच्चे का नाम' },
      fatherName: { en: 'Father Name', ta: 'தந்தையின் பெயர்', hi: 'पिता का नाम' },
      motherName: { en: 'Mother Name', ta: 'தாயின் பெயர்', hi: 'माता का नाम' },
      placeOfBirth: { en: 'Place of Birth', ta: 'பிறந்த இடம்', hi: 'जन्म स्थान' },
      gender: { en: 'Gender', ta: 'பாலினம்', hi: 'लिंग' },
      hospitalReport: { en: 'Hospital Report', ta: 'மருத்துவமனை அறிக்கை', hi: 'अस्पताल रिपोर्ट' },
      addressProof: { en: 'Address Proof', ta: 'முகவரி சான்று', hi: 'पते का प्रमाण' },
      annualIncome: { en: 'Annual Income', ta: 'வருடாந்திர வருமானம்', hi: 'वार्षिक आय' },
      familyDetails: { en: 'Family Details', ta: 'குடும்ப விவரங்கள்', hi: 'परिवार विवरण' },
      incomeProof: { en: 'Income Proof', ta: 'வருமான சான்று', hi: 'आय प्रमाण' },
      photo: { en: 'Photo', ta: 'புகைப்படம்', hi: 'फोटो' },
      communityName: { en: 'Community Name', ta: 'சமூகத்தின் பெயர்', hi: 'समुदाय का नाम' },
      parentName: { en: 'Parent Name', ta: 'பெற்றோர் பெயர்', hi: 'अभिभावक का नाम' },
      communityProof: { en: 'Community Proof', ta: 'சமூக சான்று', hi: 'समुदाय प्रमाण' },
      ageProof: { en: 'Age Proof', ta: 'வயது சான்று', hi: 'आयु प्रमाण' },
      certificateNumber: { en: 'Certificate number', ta: 'சான்றிதழ் எண்', hi: 'प्रमाणपत्र संख्या' },
      remarks: { en: 'Remarks', ta: 'குறிப்புகள்', hi: 'टिप्पणियां' },
      rejectionReason: { en: 'Rejection reason', ta: 'நிராகரிப்பு காரணம்', hi: 'अस्वीकृति का कारण' }
    };

    return labels[key]?.[this.language.currentLanguage] ?? key;
  }

  getProgressSteps(application: CertificateApplication) {
    const status = application.status;
    const isRejected = status === 'REJECTED';

    const steps: Array<{
      label: string;
      date?: string | null;
      state: 'done' | 'current' | 'upcoming';
    }> = [
      {
        label: this.t('submitted'),
        date: application.appliedDate,
        state: 'done' as 'done' | 'current' | 'upcoming'
      },
      {
        label: isRejected ? this.t('reviewCompleted') : this.t('inReview'),
        date: application.verifiedDate || application.appliedDate,
        state:
          status === 'PENDING'
            ? ('current' as const)
            : ('done' as const)
      }
    ];

    if (isRejected) {
      steps.push({
        label: this.t('rejected'),
        date: application.approvedDate || application.verifiedDate || application.appliedDate,
        state: 'current'
      });
      return steps;
    }

    steps.push({
      label: this.t('verified'),
      date: application.verifiedDate,
      state:
        status === 'VERIFIED' || status === 'APPROVED' || status === 'ISSUED'
          ? ('done' as const)
          : ('upcoming' as const)
    });

    steps.push({
      label: this.t('approved'),
      date: application.approvedDate,
      state:
        status === 'APPROVED' || status === 'ISSUED'
          ? ('done' as const)
          : ('upcoming' as const)
    });

    steps.push({
      label: 'Issued',
      date: application.approvedDate,
      state: status === 'ISSUED' ? ('done' as const) : ('upcoming' as const)
    });

    return steps.map((step, index, allSteps) => ({
      ...step,
      state:
        status === 'VERIFIED' && index === 2
          ? 'current'
          : status === 'APPROVED' && index === allSteps.length - 2
            ? 'current'
            : status === 'ISSUED' && index === allSteps.length - 1
            ? 'current'
            : step.state
    }));
  }

  formatProgressDate(value?: string | null) {
    if (!value) {
      return this.t('awaitingUpdate');
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  getDownloadUrl(downloadUrl: string) {
    return this.certificateService.resolveDownloadUrl(downloadUrl);
  }

  downloadDocument(event: Event, document: CertificateDocument) {
    event.preventDefault();

    this.certificateService.getProtectedDocument(document.downloadUrl).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = window.document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = this.getFileName(document);
        anchor.target = '_blank';
        anchor.click();
        URL.revokeObjectURL(objectUrl);
        this.feedback.success('Certificate downloaded successfully');
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('downloadDocumentError'));
        this.feedback.error('Unable to download certificate');
      }
    });
  }

  getIssuedCertificateUrl() {
    return this.certificateService.resolveDownloadUrl(this.selectedCertificate?.application?.certificateUrl || '');
  }

  downloadIssuedCertificate(event: Event) {
    event.preventDefault();

    const application = this.selectedCertificate?.application;
    const certificateUrl = application?.certificateUrl;
    if (!certificateUrl) {
      return;
    }

    this.certificateService.getProtectedDocument(certificateUrl).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const anchor = window.document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = this.getIssuedCertificateFileName(application);
        anchor.target = '_blank';
        anchor.click();
        URL.revokeObjectURL(objectUrl);
        this.feedback.success('Certificate downloaded successfully');
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('downloadIssuedError'));
        this.feedback.error('Unable to download certificate');
      }
    });
  }

  t(key: keyof typeof CERTIFICATE_TEXT) {
    return CERTIFICATE_TEXT[key][this.language.currentLanguage] ?? CERTIFICATE_TEXT[key].en;
  }

  private getFileName(document: CertificateDocument) {
    const source = document.fileUrl || document.downloadUrl || document.documentType;
    const normalized = source.replace(/\\/g, '/');
    const fileName = normalized.split('/').pop();
    return fileName && fileName.trim().length ? fileName : `${document.documentType}.file`;
  }

  private getIssuedCertificateFileName(application: CertificateApplication) {
    const certificateNumber = application.certificateNumber?.trim() || `certificate-${application.id}`;
    return `${certificateNumber}.pdf`;
  }

  private createFamilyMemberGroup() {
    return this.fb.group({
      name: ['', Validators.required],
      age: [null as number | null, [Validators.required, Validators.min(0)]],
      relationship: ['', Validators.required],
      sex: ['', Validators.required],
      profession: ['', Validators.required],
      monthlyIncome: [null as number | null, [Validators.required, Validators.min(0)]],
      annualIncome: [null as number | null, [Validators.required, Validators.min(0)]]
    });
  }

  private buildIncomePayload(userId: string) {
    const raw = this.incomeForm.getRawValue();
    const sourceOfIncome = Object.entries(raw.sourceOfIncome)
      .filter(([, selected]) => selected)
      .map(([key]) => this.humanizeIncomeSourceKey(key))
      .join(', ');

    return {
      userId,
      applicantName: raw.applicantName ?? '',
      aadhaarNumber: raw.aadhaarNumber ?? '',
      appellation: raw.appellation ?? '',
      gender: raw.gender ?? '',
      relationship: raw.relationship ?? '',
      fatherOrGuardianName: raw.fatherOrGuardianName ?? '',
      motherName: raw.motherName ?? '',
      religion: raw.religion ?? '',
      community: raw.community ?? '',
      occupation: raw.occupation ?? '',
      dateOfBirth: raw.dateOfBirth ?? '',
      maritalStatus: raw.maritalStatus ?? '',
      currentState: this.getOptionName(this.states, raw.currentState),
      currentDistrict: this.getOptionName(this.currentDistricts, raw.currentDistrict),
      currentTaluk: this.getOptionName(this.currentPanchayats, raw.currentTaluk),
      currentRevenueVillage: this.getOptionName(this.currentVillages, raw.currentRevenueVillage),
      currentStreetName: raw.currentStreetName ?? '',
      currentBuildingNumber: raw.currentBuildingNumber ?? '',
      currentPinCode: raw.currentPinCode ?? '',
      permanentAddressSameAsCurrent: String(raw.permanentAddressSameAsCurrent),
      permanentState: this.getOptionName(this.states, raw.permanentState),
      permanentDistrict: this.getOptionName(this.permanentDistricts, raw.permanentDistrict),
      permanentTaluk: this.getOptionName(this.permanentPanchayats, raw.permanentTaluk),
      permanentRevenueVillage: this.getOptionName(this.permanentVillages, raw.permanentRevenueVillage),
      permanentStreetName: raw.permanentStreetName ?? '',
      permanentBuildingNumber: raw.permanentBuildingNumber ?? '',
      permanentPinCode: raw.permanentPinCode ?? '',
      phoneNumber: raw.phoneNumber ?? '',
      mobileNumber: raw.mobileNumber ?? '',
      email: raw.email ?? '',
      totalFamilyMembers: Number(raw.totalFamilyMembers),
      familyMembersJson: JSON.stringify(raw.familyMembers),
      sourceOfIncome,
      otherIncomeSource: raw.otherIncomeSource ?? '',
      monthlyIncome: Number(raw.monthlyIncome),
      annualIncome: Number(raw.annualIncome),
      grandTotal: Number(raw.grandTotal)
    };
  }

  private buildCommunityPayload(userId: string) {
    const raw = this.communityForm.getRawValue();
    return {
      userId,
      applicantName: raw.applicantName ?? '',
      aadhaarNumber: raw.aadhaarNumber ?? '',
      appellation: raw.appellation ?? '',
      relationship: raw.relationship ?? '',
      fatherOrGuardianName: raw.fatherOrGuardianName ?? '',
      motherName: raw.motherName ?? '',
      dateOfBirth: raw.dateOfBirth ?? '',
      maritalStatus: raw.maritalStatus ?? '',
      occupation: raw.occupation ?? '',
      currentState: this.getOptionName(this.states, raw.currentState),
      currentDistrict: this.getOptionName(this.communityCurrentDistricts, raw.currentDistrict),
      currentTaluk: this.getOptionName(this.communityCurrentPanchayats, raw.currentTaluk),
      currentRevenueVillage: this.getOptionName(this.communityCurrentVillages, raw.currentRevenueVillage),
      currentStreetName: raw.currentStreetName ?? '',
      currentBuildingNumber: raw.currentBuildingNumber ?? '',
      currentPinCode: raw.currentPinCode ?? '',
      permanentAddressSameAsCurrent: String(raw.permanentAddressSameAsCurrent),
      permanentState: this.getOptionName(this.states, raw.permanentState),
      permanentDistrict: this.getOptionName(this.communityPermanentDistricts, raw.permanentDistrict),
      permanentTaluk: this.getOptionName(this.communityPermanentPanchayats, raw.permanentTaluk),
      permanentRevenueVillage: this.getOptionName(this.communityPermanentVillages, raw.permanentRevenueVillage),
      permanentStreetName: raw.permanentStreetName ?? '',
      permanentBuildingNumber: raw.permanentBuildingNumber ?? '',
      permanentPinCode: raw.permanentPinCode ?? '',
      phoneNumber: raw.phoneNumber ?? '',
      mobileNumber: raw.mobileNumber ?? '',
      email: raw.email ?? '',
      fatherCommunity: raw.fatherCommunity ?? '',
      fatherCaste: raw.fatherCaste ?? '',
      motherCommunity: raw.motherCommunity ?? '',
      motherCaste: raw.motherCaste ?? '',
      requestedCommunity: raw.requestedCommunity ?? '',
      requestedCaste: raw.requestedCaste ?? ''
    };
  }

  private buildBirthPayload(userId: string) {
    const raw = this.birthForm.getRawValue();
    return {
      userId,
      applicantName: raw.applicantName ?? '',
      aadhaarNumber: raw.aadhaarNumber ?? '',
      stateOfOccurrence: this.getOptionName(this.states, raw.stateOfOccurrence),
      primaryLanguage: raw.primaryLanguage ?? '',
      secondaryLanguage: raw.secondaryLanguage ?? '',
      reportingDate: raw.reportingDate ?? '',
      dateOfBirth: raw.dateOfBirth ?? '',
      confirmDateOfBirth: raw.confirmDateOfBirth ?? '',
      timeOfBirth: raw.timeOfBirth ?? '',
      gender: raw.gender ?? '',
      childIdType: raw.childIdType ?? '',
      childNotNamed: String(raw.childNotNamed),
      childFirstName: raw.childFirstName ?? '',
      childMiddleName: raw.childMiddleName ?? '',
      childLastName: raw.childLastName ?? '',
      confirmChildFirstName: raw.confirmChildFirstName ?? '',
      confirmChildMiddleName: raw.confirmChildMiddleName ?? '',
      confirmChildLastName: raw.confirmChildLastName ?? '',
      fatherFirstName: raw.fatherFirstName ?? '',
      fatherMiddleName: raw.fatherMiddleName ?? '',
      fatherLastName: raw.fatherLastName ?? '',
      fatherMobileNumber: raw.fatherMobileNumber ?? '',
      fatherEmail: raw.fatherEmail ?? '',
      fatherAadhaarNumber: raw.fatherAadhaarNumber ?? '',
      motherFirstName: raw.motherFirstName ?? '',
      motherMiddleName: raw.motherMiddleName ?? '',
      motherLastName: raw.motherLastName ?? '',
      motherMobileNumber: raw.motherMobileNumber ?? '',
      motherEmail: raw.motherEmail ?? '',
      motherAadhaarNumber: raw.motherAadhaarNumber ?? '',
      parentsAddressState: this.getOptionName(this.states, raw.parentsAddressState),
      parentsAddressDistrict: this.getOptionName(this.birthParentDistricts, raw.parentsAddressDistrict),
      parentsAddressTaluk: this.getOptionName(this.birthParentPanchayats, raw.parentsAddressTaluk),
      parentsAddressVillage: this.getOptionName(this.birthParentVillages, raw.parentsAddressVillage),
      parentsAddressStreetName: raw.parentsAddressStreetName ?? '',
      parentsAddressBuildingNumber: raw.parentsAddressBuildingNumber ?? '',
      parentsAddressPinCode: raw.parentsAddressPinCode ?? '',
      permanentAddressSameAsBirth: String(raw.permanentAddressSameAsBirth),
      permanentAddressState: this.getOptionName(this.states, raw.permanentAddressState),
      permanentAddressDistrict: this.getOptionName(this.birthPermanentDistricts, raw.permanentAddressDistrict),
      permanentAddressTaluk: this.getOptionName(this.birthPermanentPanchayats, raw.permanentAddressTaluk),
      permanentAddressVillage: this.getOptionName(this.birthPermanentVillages, raw.permanentAddressVillage),
      permanentAddressStreetName: raw.permanentAddressStreetName ?? '',
      permanentAddressBuildingNumber: raw.permanentAddressBuildingNumber ?? '',
      permanentAddressPinCode: raw.permanentAddressPinCode ?? '',
      placeOfBirth: raw.placeOfBirth ?? '',
      birthPlaceSameAsParentsAddress: String(raw.birthPlaceSameAsParentsAddress),
      birthPlaceState: this.getOptionName(this.states, raw.birthPlaceState),
      birthPlaceDistrict: this.getOptionName(this.birthPlaceDistricts, raw.birthPlaceDistrict),
      birthPlaceTaluk: this.getOptionName(this.birthPlacePanchayats, raw.birthPlaceTaluk),
      birthPlaceVillage: this.getOptionName(this.birthPlaceVillages, raw.birthPlaceVillage),
      registrationUnit: raw.registrationUnit ?? '',
      hospitalName: raw.hospitalName ?? '',
      motherResidenceSameAsParentsAddress: String(raw.motherResidenceSameAsParentsAddress),
      motherResidenceState: this.getOptionName(this.states, raw.motherResidenceState),
      motherResidenceDistrict: this.getOptionName(this.motherResidenceDistricts, raw.motherResidenceDistrict),
      motherResidenceTaluk: this.getOptionName(this.motherResidencePanchayats, raw.motherResidenceTaluk),
      motherResidenceVillage: this.getOptionName(this.motherResidenceVillages, raw.motherResidenceVillage),
      fatherReligion: raw.fatherReligion ?? '',
      fatherEducation: raw.fatherEducation ?? '',
      fatherOccupation: raw.fatherOccupation ?? '',
      motherReligion: raw.motherReligion ?? '',
      motherEducation: raw.motherEducation ?? '',
      motherOccupation: raw.motherOccupation ?? '',
      motherAgeAtMarriage: Number(raw.motherAgeAtMarriage),
      motherAgeAtBirth: Number(raw.motherAgeAtBirth),
      childrenBornAlive: Number(raw.childrenBornAlive),
      deliveryAttentionType: raw.deliveryAttentionType ?? '',
      deliveryMethod: raw.deliveryMethod ?? '',
      birthWeight: Number(raw.birthWeight),
      pregnancyDurationWeeks: Number(raw.pregnancyDurationWeeks),
      certificateLanguage: raw.certificateLanguage ?? '',
      declarationAccepted: String(raw.declarationAccepted)
    };
  }

  private humanizeIncomeSourceKey(key: string) {
    return key
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^./, (value) => value.toUpperCase());
  }

  private syncPermanentAddress(sameAsCurrent: boolean) {
    if (!sameAsCurrent) {
      return;
    }

    this.permanentDistricts = [...this.currentDistricts];
    this.permanentPanchayats = [...this.currentPanchayats];
    this.permanentVillages = [...this.currentVillages];
    this.incomeForm.patchValue(
      {
        permanentState: this.incomeForm.get('currentState')?.value,
        permanentDistrict: this.incomeForm.get('currentDistrict')?.value,
        permanentTaluk: this.incomeForm.get('currentTaluk')?.value,
        permanentRevenueVillage: this.incomeForm.get('currentRevenueVillage')?.value,
        permanentStreetName: this.incomeForm.get('currentStreetName')?.value,
        permanentBuildingNumber: this.incomeForm.get('currentBuildingNumber')?.value,
        permanentPinCode: this.incomeForm.get('currentPinCode')?.value
      },
      { emitEvent: false }
    );
  }

  private syncCommunityPermanentAddress(sameAsCurrent: boolean) {
    if (!sameAsCurrent) {
      return;
    }

    this.communityPermanentDistricts = [...this.communityCurrentDistricts];
    this.communityPermanentPanchayats = [...this.communityCurrentPanchayats];
    this.communityPermanentVillages = [...this.communityCurrentVillages];
    this.communityForm.patchValue(
      {
        permanentState: this.communityForm.get('currentState')?.value,
        permanentDistrict: this.communityForm.get('currentDistrict')?.value,
        permanentTaluk: this.communityForm.get('currentTaluk')?.value,
        permanentRevenueVillage: this.communityForm.get('currentRevenueVillage')?.value,
        permanentStreetName: this.communityForm.get('currentStreetName')?.value,
        permanentBuildingNumber: this.communityForm.get('currentBuildingNumber')?.value,
        permanentPinCode: this.communityForm.get('currentPinCode')?.value
      },
      { emitEvent: false }
    );
  }

  private syncBirthPermanentAddress(same: boolean) {
    if (!same) {
      return;
    }

    this.birthPermanentDistricts = [...this.birthParentDistricts];
    this.birthPermanentPanchayats = [...this.birthParentPanchayats];
    this.birthPermanentVillages = [...this.birthParentVillages];
    this.birthForm.patchValue({
      permanentAddressState: this.birthForm.get('parentsAddressState')?.value,
      permanentAddressDistrict: this.birthForm.get('parentsAddressDistrict')?.value,
      permanentAddressTaluk: this.birthForm.get('parentsAddressTaluk')?.value,
      permanentAddressVillage: this.birthForm.get('parentsAddressVillage')?.value,
      permanentAddressStreetName: this.birthForm.get('parentsAddressStreetName')?.value,
      permanentAddressBuildingNumber: this.birthForm.get('parentsAddressBuildingNumber')?.value,
      permanentAddressPinCode: this.birthForm.get('parentsAddressPinCode')?.value
    }, { emitEvent: false });
  }

  private syncBirthPlaceAddress(same: boolean) {
    if (!same) {
      return;
    }

    this.birthPlaceDistricts = [...this.birthParentDistricts];
    this.birthPlacePanchayats = [...this.birthParentPanchayats];
    this.birthPlaceVillages = [...this.birthParentVillages];
    this.birthForm.patchValue({
      birthPlaceState: this.birthForm.get('parentsAddressState')?.value,
      birthPlaceDistrict: this.birthForm.get('parentsAddressDistrict')?.value,
      birthPlaceTaluk: this.birthForm.get('parentsAddressTaluk')?.value,
      birthPlaceVillage: this.birthForm.get('parentsAddressVillage')?.value
    }, { emitEvent: false });
  }

  private syncMotherResidence(same: boolean) {
    if (!same) {
      return;
    }

    this.motherResidenceDistricts = [...this.birthParentDistricts];
    this.motherResidencePanchayats = [...this.birthParentPanchayats];
    this.motherResidenceVillages = [...this.birthParentVillages];
    this.birthForm.patchValue({
      motherResidenceState: this.birthForm.get('parentsAddressState')?.value,
      motherResidenceDistrict: this.birthForm.get('parentsAddressDistrict')?.value,
      motherResidenceTaluk: this.birthForm.get('parentsAddressTaluk')?.value,
      motherResidenceVillage: this.birthForm.get('parentsAddressVillage')?.value
    }, { emitEvent: false });
  }

  private loadStates() {
    this.masterService.getStates().subscribe({
      next: (response) => {
        this.states = response ?? [];
        const tamilNadu = this.states.find((state) => state.name.toLowerCase() === 'tamil nadu');
        const defaultStateId = tamilNadu?.id ?? this.states[0]?.id ?? null;
        this.incomeForm.patchValue(
          {
            currentState: defaultStateId,
            permanentState: defaultStateId
          },
          { emitEvent: false }
        );
        this.communityForm.patchValue(
          {
            currentState: defaultStateId,
            permanentState: defaultStateId
          },
          { emitEvent: false }
        );
        this.birthForm.patchValue(
          {
            stateOfOccurrence: defaultStateId,
            parentsAddressState: defaultStateId,
            permanentAddressState: defaultStateId,
            birthPlaceState: defaultStateId,
            motherResidenceState: defaultStateId
          },
          { emitEvent: false }
        );
        if (defaultStateId) {
          this.onCurrentStateChange();
          this.onPermanentStateChange();
          this.onCommunityCurrentStateChange();
          this.onCommunityPermanentStateChange();
          this.onBirthParentsStateChange();
          this.onBirthPermanentStateChange();
          this.onBirthPlaceStateChange();
          this.onMotherResidenceStateChange();
        }
      }
    });
  }

  private onLocationStateChange(
    prefix: 'parentsAddress' | 'permanentAddress' | 'birthPlace' | 'motherResidence',
    districtsRef: LocationOption[],
    panchayatsRef: LocationOption[],
    villagesRef: LocationOption[],
    form = this.birthForm
  ) {
    const stateId = form.get(`${prefix}State`)?.value as number | null;
    form.patchValue({
      [`${prefix}District`]: null,
      [`${prefix}Taluk`]: null,
      [`${prefix}Village`]: null
    }, { emitEvent: false });
    districtsRef.splice(0, districtsRef.length);
    panchayatsRef.splice(0, panchayatsRef.length);
    villagesRef.splice(0, villagesRef.length);
    if (!stateId) {
      return;
    }
    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        districtsRef.push(...(response ?? []));
        if (prefix === 'parentsAddress') {
          if (this.birthForm.get('permanentAddressSameAsBirth')?.value) {
            this.syncBirthPermanentAddress(true);
          }
          if (this.birthForm.get('birthPlaceSameAsParentsAddress')?.value) {
            this.syncBirthPlaceAddress(true);
          }
          if (this.birthForm.get('motherResidenceSameAsParentsAddress')?.value) {
            this.syncMotherResidence(true);
          }
        }
      }
    });
  }

  private onLocationDistrictChange(
    prefix: 'parentsAddress' | 'permanentAddress' | 'birthPlace' | 'motherResidence',
    panchayatsRef: LocationOption[],
    villagesRef: LocationOption[],
    form = this.birthForm
  ) {
    const districtId = form.get(`${prefix}District`)?.value as number | null;
    form.patchValue({
      [`${prefix}Taluk`]: null,
      [`${prefix}Village`]: null
    }, { emitEvent: false });
    panchayatsRef.splice(0, panchayatsRef.length);
    villagesRef.splice(0, villagesRef.length);
    if (!districtId) {
      return;
    }
    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        panchayatsRef.push(...(response ?? []));
        if (prefix === 'parentsAddress') {
          if (this.birthForm.get('permanentAddressSameAsBirth')?.value) {
            this.syncBirthPermanentAddress(true);
          }
          if (this.birthForm.get('birthPlaceSameAsParentsAddress')?.value) {
            this.syncBirthPlaceAddress(true);
          }
          if (this.birthForm.get('motherResidenceSameAsParentsAddress')?.value) {
            this.syncMotherResidence(true);
          }
        }
      }
    });
  }

  private onLocationTalukChange(
    prefix: 'parentsAddress' | 'permanentAddress' | 'birthPlace' | 'motherResidence',
    villagesRef: LocationOption[],
    form = this.birthForm
  ) {
    const panchayatId = form.get(`${prefix}Taluk`)?.value as number | null;
    form.patchValue({ [`${prefix}Village`]: null }, { emitEvent: false });
    villagesRef.splice(0, villagesRef.length);
    if (!panchayatId) {
      return;
    }
    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        villagesRef.push(...(response ?? []));
        if (prefix === 'parentsAddress') {
          if (this.birthForm.get('permanentAddressSameAsBirth')?.value) {
            this.syncBirthPermanentAddress(true);
          }
          if (this.birthForm.get('birthPlaceSameAsParentsAddress')?.value) {
            this.syncBirthPlaceAddress(true);
          }
          if (this.birthForm.get('motherResidenceSameAsParentsAddress')?.value) {
            this.syncMotherResidence(true);
          }
        }
      }
    });
  }

  private getOptionName(options: LocationOption[], id: number | string | null | undefined) {
    const match = options.find((option) => String(option.id) === String(id));
    return match?.name ?? '';
  }

  private resetIncomeForm() {
    while (this.familyMembers.length > 1) {
      this.familyMembers.removeAt(this.familyMembers.length - 1);
    }
    this.familyMembers.at(0).reset({
      name: '',
      age: null,
      relationship: '',
      sex: '',
      profession: '',
      monthlyIncome: null,
      annualIncome: null
    });

    this.incomeForm.reset({
      applicantName: '',
      aadhaarNumber: '',
      appellation: 'Mr',
      gender: '',
      relationship: 'Self',
      fatherOrGuardianName: '',
      motherName: '',
      religion: '',
      community: '',
      occupation: '',
      dateOfBirth: '',
      maritalStatus: '',
      currentState: this.incomeForm.get('currentState')?.value ?? null,
      currentDistrict: null,
      currentTaluk: null,
      currentRevenueVillage: null,
      currentStreetName: '',
      currentBuildingNumber: '',
      currentPinCode: '',
      permanentAddressSameAsCurrent: true,
      permanentState: this.incomeForm.get('permanentState')?.value ?? this.incomeForm.get('currentState')?.value ?? null,
      permanentDistrict: null,
      permanentTaluk: null,
      permanentRevenueVillage: null,
      permanentStreetName: '',
      permanentBuildingNumber: '',
      permanentPinCode: '',
      phoneNumber: '',
      mobileNumber: '',
      email: '',
      totalFamilyMembers: 1,
      sourceOfIncome: {
        agricultureAndAllied: false,
        salary: false,
        business: false,
        rent: false,
        others: false
      },
      otherIncomeSource: '',
      monthlyIncome: null,
      annualIncome: null,
      grandTotal: null
    });
  }

  private resetCommunityForm() {
    const defaultStateId = this.communityForm.get('currentState')?.value
      ?? this.states.find((state) => state.name.toLowerCase() === 'tamil nadu')?.id
      ?? this.states[0]?.id
      ?? null;

    this.communityCurrentDistricts = [];
    this.communityCurrentPanchayats = [];
    this.communityCurrentVillages = [];
    this.communityPermanentDistricts = [];
    this.communityPermanentPanchayats = [];
    this.communityPermanentVillages = [];

    this.communityForm.reset({
      applicantName: '',
      aadhaarNumber: '',
      appellation: 'Mr',
      relationship: 'Self',
      fatherOrGuardianName: '',
      motherName: '',
      dateOfBirth: '',
      maritalStatus: '',
      occupation: '',
      currentState: defaultStateId,
      currentDistrict: null,
      currentTaluk: null,
      currentRevenueVillage: null,
      currentStreetName: '',
      currentBuildingNumber: '',
      currentPinCode: '',
      permanentAddressSameAsCurrent: true,
      permanentState: defaultStateId,
      permanentDistrict: null,
      permanentTaluk: null,
      permanentRevenueVillage: null,
      permanentStreetName: '',
      permanentBuildingNumber: '',
      permanentPinCode: '',
      phoneNumber: '',
      mobileNumber: '',
      email: '',
      fatherCommunity: '',
      fatherCaste: '',
      motherCommunity: '',
      motherCaste: '',
      requestedCommunity: '',
      requestedCaste: ''
    });

    if (defaultStateId) {
      this.onCommunityCurrentStateChange();
      this.onCommunityPermanentStateChange();
    }
  }

  private resetBirthForm() {
    const defaultStateId = this.birthForm.get('stateOfOccurrence')?.value ?? this.states.find((state) => state.name.toLowerCase() === 'tamil nadu')?.id ?? this.states[0]?.id ?? null;
    this.birthParentDistricts = [];
    this.birthParentPanchayats = [];
    this.birthParentVillages = [];
    this.birthPermanentDistricts = [];
    this.birthPermanentPanchayats = [];
    this.birthPermanentVillages = [];
    this.birthPlaceDistricts = [];
    this.birthPlacePanchayats = [];
    this.birthPlaceVillages = [];
    this.motherResidenceDistricts = [];
    this.motherResidencePanchayats = [];
    this.motherResidenceVillages = [];
    this.birthForm.reset({
      applicantName: '',
      aadhaarNumber: '',
      stateOfOccurrence: defaultStateId,
      primaryLanguage: 'English',
      secondaryLanguage: 'Tamil',
      reportingDate: '',
      dateOfBirth: '',
      confirmDateOfBirth: '',
      timeOfBirth: '',
      gender: '',
      childIdType: 'Not Available',
      childNotNamed: false,
      childFirstName: '',
      childMiddleName: '',
      childLastName: '',
      confirmChildFirstName: '',
      confirmChildMiddleName: '',
      confirmChildLastName: '',
      fatherFirstName: '',
      fatherMiddleName: '',
      fatherLastName: '',
      fatherMobileNumber: '',
      fatherEmail: '',
      fatherAadhaarNumber: '',
      motherFirstName: '',
      motherMiddleName: '',
      motherLastName: '',
      motherMobileNumber: '',
      motherEmail: '',
      motherAadhaarNumber: '',
      parentsAddressState: defaultStateId,
      parentsAddressDistrict: null,
      parentsAddressTaluk: null,
      parentsAddressVillage: null,
      parentsAddressStreetName: '',
      parentsAddressBuildingNumber: '',
      parentsAddressPinCode: '',
      permanentAddressSameAsBirth: true,
      permanentAddressState: defaultStateId,
      permanentAddressDistrict: null,
      permanentAddressTaluk: null,
      permanentAddressVillage: null,
      permanentAddressStreetName: '',
      permanentAddressBuildingNumber: '',
      permanentAddressPinCode: '',
      placeOfBirth: 'Hospital/Institution',
      birthPlaceSameAsParentsAddress: false,
      birthPlaceState: defaultStateId,
      birthPlaceDistrict: null,
      birthPlaceTaluk: null,
      birthPlaceVillage: null,
      registrationUnit: '',
      hospitalName: '',
      motherResidenceSameAsParentsAddress: true,
      motherResidenceState: defaultStateId,
      motherResidenceDistrict: null,
      motherResidenceTaluk: null,
      motherResidenceVillage: null,
      fatherReligion: '',
      fatherEducation: '',
      fatherOccupation: '',
      motherReligion: '',
      motherEducation: '',
      motherOccupation: '',
      motherAgeAtMarriage: null,
      motherAgeAtBirth: null,
      childrenBornAlive: null,
      deliveryAttentionType: '',
      deliveryMethod: '',
      birthWeight: null,
      pregnancyDurationWeeks: null,
      certificateLanguage: 'English',
      declarationAccepted: false
    });
    if (defaultStateId) {
      this.onBirthParentsStateChange();
      this.onBirthPermanentStateChange();
      this.onBirthPlaceStateChange();
      this.onMotherResidenceStateChange();
    }
  }
}

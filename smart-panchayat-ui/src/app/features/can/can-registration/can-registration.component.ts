import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { CanProfile, CanRegistrationPayload } from '../../../core/models/can.models';
import { CanService } from '../../../core/services/can.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

const CAN_TEXT = {
  title: { en: 'CAN Registration', ta: 'கேன் பதிவு', hi: 'CAN पंजीकरण' },
  subtitle: {
    en: 'Create your Citizen Access Number profile for certificate and service applications.',
    ta: 'சான்றிதழ் மற்றும் சேவை விண்ணப்பங்களுக்கு உங்கள் Citizen Access Number சுயவிவரத்தை உருவாக்குங்கள்.',
    hi: 'प्रमाणपत्र और सेवा आवेदनों के लिए अपना Citizen Access Number प्रोफाइल बनाएं।'
  },
  profileSummary: { en: 'CAN Profile Summary', ta: 'கேன் சுயவிவர சுருக்கம்', hi: 'CAN प्रोफाइल सारांश' },
  canNumber: { en: 'CAN Number', ta: 'கேன் எண்', hi: 'CAN संख्या' },
  lastUpdated: { en: 'Last Updated', ta: 'கடைசியாக புதுப்பிக்கப்பட்டது', hi: 'अंतिम अपडेट' },
  applicantDetails: { en: 'Applicant Details', ta: 'விண்ணப்பதாரர் விவரங்கள்', hi: 'आवेदक विवरण' },
  currentAddress: { en: 'Current Address', ta: 'தற்போதைய முகவரி', hi: 'वर्तमान पता' },
  permanentAddress: { en: 'Permanent Address', ta: 'நிலையான முகவரி', hi: 'स्थायी पता' },
  contactDetails: { en: 'Contact Details', ta: 'தொடர்பு விவரங்கள்', hi: 'संपर्क विवरण' },
  register: { en: 'Register CAN', ta: 'கேன் பதிவு செய்', hi: 'CAN पंजीकृत करें' },
  update: { en: 'Update CAN Profile', ta: 'கேன் சுயவிவரத்தை புதுப்பி', hi: 'CAN प्रोफाइल अपडेट करें' },
  refresh: { en: 'Refresh CAN profile', ta: 'கேன் சுயவிவரத்தை புதுப்பித்து ஏற்று', hi: 'CAN प्रोफाइल रिफ्रेश करें' },
  saveSuccess: { en: 'CAN profile saved successfully.', ta: 'கேன் சுயவிவரம் வெற்றிகரமாக சேமிக்கப்பட்டது.', hi: 'CAN प्रोफाइल सफलतापूर्वक सहेजा गया।' },
  loadError: { en: 'Unable to load CAN profile right now.', ta: 'கேன் சுயவிவரத்தை தற்போது ஏற்ற முடியவில்லை.', hi: 'अभी CAN प्रोफाइल लोड नहीं हो सका।' },
  saveError: { en: 'Unable to save CAN profile.', ta: 'கேன் சுயவிவரத்தை சேமிக்க முடியவில்லை.', hi: 'CAN प्रोफाइल सहेजी नहीं जा सकी।' },
  fillRequired: { en: 'Please complete all required CAN fields.', ta: 'தேவையான அனைத்து கேன் புலங்களையும் பூர்த்தி செய்யவும்.', hi: 'कृपया सभी आवश्यक CAN फ़ील्ड भरें।' },
  sameAsCurrent: { en: 'Permanent address same as current address', ta: 'நிலையான முகவரி தற்போதைய முகவரியே', hi: 'स्थायी पता वर्तमान पते जैसा ही है' },
  noProfile: { en: 'No CAN profile found yet. Complete the form below to register one.', ta: 'இன்னும் கேன் சுயவிவரம் இல்லை. ஒன்றை பதிவு செய்ய கீழே உள்ள படிவத்தை நிரப்புங்கள்.', hi: 'अभी कोई CAN प्रोफाइल नहीं मिला। एक पंजीकृत करने के लिए नीचे दिया गया फ़ॉर्म भरें।' },
  identityHint: { en: 'Use the TNeGA-style citizen profile details here so certificate workflows can reuse them later.', ta: 'பின்னர் சான்றிதழ் பணிப்போக்குகள் மீண்டும் பயன்படுத்த TNeGA-styled குடிமக்கள் சுயவிவர விவரங்களை இங்கே நிரப்புங்கள்.', hi: 'बाद में प्रमाणपत्र वर्कफ़्लो में पुन: उपयोग के लिए यहां TNeGA-शैली नागरिक प्रोफाइल विवरण भरें।' }
} as const;

@Component({
  selector: 'app-can-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './can-registration.component.html',
  styleUrl: './can-registration.component.css'
})
export class CanRegistrationComponent implements OnInit {
  loading = false;
  submitting = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  profile: CanProfile | null = null;
  readonly documentTypeOptions = ['Aadhaar Number', 'Voter ID', 'Driving Licence', 'Passport', 'PAN Card'];
  readonly genderOptions = ['Male', 'Female', 'Transgender', 'Other'];
  readonly maritalStatusOptions = ['Single', 'Married', 'Widowed', 'Divorced', 'Separated'];
  readonly relationshipOptions = ['Father', 'Mother', 'Guardian', 'Husband', 'Wife'];
  readonly religionOptions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Other'];
  readonly communityOptions = ['OC', 'BC', 'MBC', 'SC', 'ST', 'Other'];
  readonly occupationOptions = ['Student', 'Farmer', 'Private Employee', 'Government Employee', 'Business', 'Self Employed', 'Homemaker', 'Daily Wage Worker', 'Retired', 'Other'];

  readonly form;

  constructor(
    private readonly fb: FormBuilder,
    private readonly canService: CanService,
    private readonly apiMessage: ApiMessageService,
    private readonly session: SessionService,
    public readonly language: LanguageService
  ) {
    this.form = this.fb.group({
      documentType1: ['Aadhaar Number', Validators.required],
      documentType2: [''],
      aadhaarNumber: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(12)]],
      secondaryDocumentNumber: [''],
      applicantName: ['', Validators.required],
      applicantInitial: [''],
      gender: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      relationship: ['', Validators.required],
      fatherOrGuardianName: ['', Validators.required],
      motherName: ['', Validators.required],
      religion: ['', Validators.required],
      community: ['', Validators.required],
      occupation: ['', Validators.required],
      educationQualification: [''],
      currentState: ['Tamil Nadu', Validators.required],
      currentDistrict: ['', Validators.required],
      currentRevenueVillage: ['', Validators.required],
      currentAdminUnit: [''],
      currentWardArea: [''],
      currentStreetName: ['', Validators.required],
      currentLocality: ['', Validators.required],
      currentBlockName: [''],
      currentBuildingNumber: ['', Validators.required],
      currentPinCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      permanentAddressSameAsCurrent: [true],
      permanentState: ['Tamil Nadu'],
      permanentDistrict: [''],
      permanentRevenueVillage: [''],
      permanentAdminUnit: [''],
      permanentWardArea: [''],
      permanentStreetName: [''],
      permanentLocality: [''],
      permanentBlockName: [''],
      permanentBuildingNumber: [''],
      permanentPinCode: [''],
      phoneNumber: [''],
      mobileNumber: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(10)]],
      email: ['']
    });
  }

  ngOnInit() {
    this.resetForm();
    this.messageTone = 'info';
    this.message = this.t('noProfile');
  }

  t(key: keyof typeof CAN_TEXT) {
    return CAN_TEXT[key][this.language.currentLanguage] ?? CAN_TEXT[key].en;
  }

  get hasExistingProfile() {
    return !!this.profile?.canNumber;
  }

  get permanentAddressLocked() {
    return !!this.form.get('permanentAddressSameAsCurrent')?.value;
  }

  refresh() {
    this.loadProfile();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageTone = 'error';
      this.message = this.t('fillRequired');
      return;
    }

    this.submitting = true;
    this.message = '';
    const payload = this.buildPayload();
    const request = this.profile?.canNumber
      ? this.canService.update(this.profile.canNumber, payload)
      : this.canService.register(payload);

    request.subscribe({
      next: (profile) => {
        this.profile = profile;
        this.patchProfile(profile);
        this.submitting = false;
        this.messageTone = 'success';
        this.message = this.t('saveSuccess');
      },
      error: (error) => {
        this.submitting = false;
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, this.t('saveError'));
      }
    });
  }

  private loadProfile() {
    if (!this.session.token || !this.session.userId) {
      this.profile = null;
      this.resetForm();
      this.loading = false;
      this.messageTone = 'info';
      this.message = this.t('noProfile');
      return;
    }

    this.loading = true;
    this.message = '';
    this.canService.getMyProfile().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.patchProfile(profile);
        this.loading = false;
      },
      error: (error) => {
        this.profile = null;
        this.resetForm();
        this.loading = false;
        const status = error?.status ?? 0;
        if (status && status !== 404) {
          this.messageTone = 'error';
          this.message = this.apiMessage.getErrorMessage(error, this.t('loadError'));
        } else {
          this.messageTone = 'info';
          this.message = this.t('noProfile');
        }
      }
    });
  }

  private patchProfile(profile: CanProfile) {
    this.form.patchValue({
      documentType1: profile.documentType1,
      documentType2: profile.documentType2 ?? '',
      aadhaarNumber: '',
      secondaryDocumentNumber: profile.secondaryDocumentNumber ?? '',
      applicantName: profile.applicantName,
      applicantInitial: profile.applicantInitial ?? '',
      gender: profile.gender,
      maritalStatus: profile.maritalStatus,
      dateOfBirth: profile.dateOfBirth,
      relationship: profile.relationship,
      fatherOrGuardianName: profile.fatherOrGuardianName,
      motherName: profile.motherName,
      religion: profile.religion,
      community: profile.community,
      occupation: profile.occupation,
      educationQualification: profile.educationQualification ?? '',
      currentState: profile.currentState,
      currentDistrict: profile.currentDistrict,
      currentRevenueVillage: profile.currentRevenueVillage,
      currentAdminUnit: profile.currentAdminUnit ?? '',
      currentWardArea: profile.currentWardArea ?? '',
      currentStreetName: profile.currentStreetName,
      currentLocality: profile.currentLocality,
      currentBlockName: profile.currentBlockName ?? '',
      currentBuildingNumber: profile.currentBuildingNumber,
      currentPinCode: profile.currentPinCode,
      permanentAddressSameAsCurrent: profile.permanentAddressSameAsCurrent,
      permanentState: profile.permanentState,
      permanentDistrict: profile.permanentDistrict,
      permanentRevenueVillage: profile.permanentRevenueVillage,
      permanentAdminUnit: profile.permanentAdminUnit ?? '',
      permanentWardArea: profile.permanentWardArea ?? '',
      permanentStreetName: profile.permanentStreetName,
      permanentLocality: profile.permanentLocality,
      permanentBlockName: profile.permanentBlockName ?? '',
      permanentBuildingNumber: profile.permanentBuildingNumber,
      permanentPinCode: profile.permanentPinCode,
      phoneNumber: profile.phoneNumber ?? '',
      mobileNumber: profile.mobileNumber,
      email: profile.email ?? ''
    });
  }

  private resetForm() {
    this.form.reset({
      documentType1: 'Aadhaar Number',
      documentType2: '',
      aadhaarNumber: '',
      secondaryDocumentNumber: '',
      applicantName: '',
      applicantInitial: '',
      gender: '',
      maritalStatus: '',
      dateOfBirth: '',
      relationship: '',
      fatherOrGuardianName: '',
      motherName: '',
      religion: '',
      community: '',
      occupation: '',
      educationQualification: '',
      currentState: 'Tamil Nadu',
      currentDistrict: '',
      currentRevenueVillage: '',
      currentAdminUnit: '',
      currentWardArea: '',
      currentStreetName: '',
      currentLocality: '',
      currentBlockName: '',
      currentBuildingNumber: '',
      currentPinCode: '',
      permanentAddressSameAsCurrent: true,
      permanentState: 'Tamil Nadu',
      permanentDistrict: '',
      permanentRevenueVillage: '',
      permanentAdminUnit: '',
      permanentWardArea: '',
      permanentStreetName: '',
      permanentLocality: '',
      permanentBlockName: '',
      permanentBuildingNumber: '',
      permanentPinCode: '',
      phoneNumber: '',
      mobileNumber: '',
      email: ''
    });
  }

  private buildPayload(): CanRegistrationPayload {
    const raw = this.form.getRawValue();
    const same = !!raw.permanentAddressSameAsCurrent;

    return {
      userId: this.session.userId,
      documentType1: raw.documentType1 || 'Aadhaar Number',
      documentType2: raw.documentType2 || null,
      aadhaarNumber: raw.aadhaarNumber || '',
      secondaryDocumentNumber: raw.secondaryDocumentNumber || null,
      applicantName: raw.applicantName || '',
      applicantInitial: raw.applicantInitial || null,
      gender: raw.gender || '',
      maritalStatus: raw.maritalStatus || '',
      dateOfBirth: raw.dateOfBirth || '',
      relationship: raw.relationship || '',
      fatherOrGuardianName: raw.fatherOrGuardianName || '',
      motherName: raw.motherName || '',
      religion: raw.religion || '',
      community: raw.community || '',
      occupation: raw.occupation || '',
      educationQualification: raw.educationQualification || null,
      currentState: raw.currentState || 'Tamil Nadu',
      currentDistrict: raw.currentDistrict || '',
      currentRevenueVillage: raw.currentRevenueVillage || '',
      currentAdminUnit: raw.currentAdminUnit || null,
      currentWardArea: raw.currentWardArea || null,
      currentStreetName: raw.currentStreetName || '',
      currentLocality: raw.currentLocality || '',
      currentBlockName: raw.currentBlockName || null,
      currentBuildingNumber: raw.currentBuildingNumber || '',
      currentPinCode: raw.currentPinCode || '',
      permanentAddressSameAsCurrent: same,
      permanentState: same ? null : raw.permanentState || '',
      permanentDistrict: same ? null : raw.permanentDistrict || '',
      permanentRevenueVillage: same ? null : raw.permanentRevenueVillage || '',
      permanentAdminUnit: same ? null : raw.permanentAdminUnit || null,
      permanentWardArea: same ? null : raw.permanentWardArea || null,
      permanentStreetName: same ? null : raw.permanentStreetName || '',
      permanentLocality: same ? null : raw.permanentLocality || '',
      permanentBlockName: same ? null : raw.permanentBlockName || null,
      permanentBuildingNumber: same ? null : raw.permanentBuildingNumber || '',
      permanentPinCode: same ? null : raw.permanentPinCode || '',
      phoneNumber: raw.phoneNumber || null,
      mobileNumber: raw.mobileNumber || '',
      email: raw.email || null
    };
  }
}

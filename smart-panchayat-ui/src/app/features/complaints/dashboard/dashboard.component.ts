import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AnnouncementItem } from '../../../core/models/announcement.models';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { CertificateApplication, CertificateDashboardCounts, CertificateStatus } from '../../../core/models/certificate.models';
import { DashboardChartItem } from '../../../core/models/dashboard.models';
import { Complaint, ComplaintIntelligenceSummary } from '../../../core/models/complaint.models';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { AuthService, ManagedUser } from '../../../core/services/auth.service';
import { CertificateService } from '../../../core/services/certificate.service';
import { ComplaintService } from '../../../core/services/complaint.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';

const DASHBOARD_TEXT: Record<string, Record<'en' | 'ta' | 'hi', string>> = {
  citizenDashboardTitle: { en: 'Citizen Service Dashboard', ta: 'குடிமக்கள் சேவை டாஷ்போர்டு', hi: 'नागरिक सेवा डैशबोर्ड' },
  mainDashboardTitle: { en: 'Smart Panchayat Dashboard', ta: 'ஸ்மார்ட் பஞ்சாயத்து டாஷ்போர்டு', hi: 'स्मार्ट पंचायत डैशबोर्ड' },
  citizenDashboardSubtitle: {
    en: 'Track your complaints, certificate progress, ward updates, and service announcements from one place.',
    ta: 'ஒரே இடத்தில் இருந்து உங்கள் புகார்கள், சான்றிதழ் முன்னேற்றம், வார்டு புதுப்பிப்புகள் மற்றும் அறிவிப்புகளை கண்காணிக்கலாம்.',
    hi: 'एक ही जगह से अपनी शिकायतें, प्रमाणपत्र प्रगति, वार्ड अपडेट और घोषणाएं देखें।'
  },
  mainDashboardSubtitle: {
    en: 'Monitor village complaints, certificates, and service delivery from one modern governance workspace.',
    ta: 'ஒரு நவீன ஆட்சி பணித்தளத்தில் இருந்து கிராம புகார்கள், சான்றிதழ்கள் மற்றும் சேவை வழங்கலை கண்காணிக்கலாம்.',
    hi: 'एक आधुनिक गवर्नेंस वर्कस्पेस से गांव की शिकायतें, प्रमाणपत्र और सेवा वितरण देखें।'
  },
  citizenServices: { en: 'Citizen Services', ta: 'குடிமக்கள் சேவைகள்', hi: 'नागरिक सेवाएं' },
  governanceHub: { en: 'Digital Governance Hub', ta: 'டிஜிட்டல் ஆட்சி மையம்', hi: 'डिजिटल गवर्नेंस हब' },
  citizenHeroTitle: {
    en: 'Your panchayat services, complaint tracking, and certificate progress in one dashboard.',
    ta: 'உங்கள் பஞ்சாயத்து சேவைகள், புகார் கண்காணிப்பு மற்றும் சான்றிதழ் முன்னேற்றம் ஒரே டாஷ்போர்டில்.',
    hi: 'आपकी पंचायत सेवाएं, शिकायत ट्रैकिंग और प्रमाणपत्र प्रगति एक ही डैशबोर्ड में।'
  },
  mainHeroTitle: {
    en: 'Responsive e-governance dashboard for complaints, certificates, and ward activity.',
    ta: 'புகார்கள், சான்றிதழ்கள் மற்றும் வார்டு செயல்பாடுகளுக்கான துரித மின்-ஆட்சி டாஷ்போர்டு.',
    hi: 'शिकायतों, प्रमाणपत्रों और वार्ड गतिविधि के लिए रिस्पॉन्सिव ई-गवर्नेंस डैशबोर्ड।'
  },
  citizenHeroCopy: {
    en: 'Open the main service areas quickly, watch your ward complaint load, and keep up with the latest announcements.',
    ta: 'முக்கிய சேவை பகுதிகளை விரைவாக திறந்து, உங்கள் வார்டு புகார் எண்ணிக்கையை பார்த்து, சமீபத்திய அறிவிப்புகளுடன் இணைந்திருங்கள்.',
    hi: 'मुख्य सेवा क्षेत्रों को जल्दी खोलें, अपने वार्ड की शिकायत स्थिति देखें और नवीनतम घोषणाओं से जुड़े रहें।'
  },
  mainHeroCopy: {
    en: 'Track grievance trends, certificate movement, and key public-service actions with a clean Smart Panchayat view.',
    ta: 'தெளிவான ஸ்மார்ட் பஞ்சாயத்து பார்வையில் புகார் போக்குகள், சான்றிதழ் நகர்வு மற்றும் முக்கிய சேவை நடவடிக்கைகளை கண்காணிக்கவும்.',
    hi: 'साफ स्मार्ट पंचायत दृश्य में शिकायत रुझान, प्रमाणपत्र प्रगति और मुख्य सेवा गतिविधियां देखें।'
  },
  openComplaints: { en: 'Open Complaints', ta: 'புகார்களை திற', hi: 'शिकायतें खोलें' },
  openCertificates: { en: 'Open Certificates', ta: 'சான்றிதழ்களை திற', hi: 'प्रमाणपत्र खोलें' },
  openCan: { en: 'Open CAN', ta: 'கேனை திற', hi: 'CAN खोलें' },
  registerCan: { en: 'Register CAN', ta: 'கேன் பதிவு', hi: 'CAN पंजीकरण' },
  getCanNumber: { en: 'Get CAN Number', ta: 'கேன் எண்ணைப் பெற', hi: 'CAN नंबर पाएँ' },
  openAnnouncements: { en: 'Open Announcements', ta: 'அறிவிப்புகளை திற', hi: 'घोषणाएं खोलें' },
  quickOverview: { en: 'Citizen Quick Overview', ta: 'குடிமக்கள் விரைவு பார்வை', hi: 'नागरिक त्वरित अवलोकन' },
  quickOverviewCopy: {
    en: 'Everything most citizens need is grouped into four simple service areas.',
    ta: 'பெரும்பாலான குடிமக்களுக்கு தேவையானவை நான்கு எளிய சேவை பகுதிகளில் தொகுக்கப்பட்டுள்ளன.',
    hi: 'अधिकांश नागरिकों की जरूरतें चार सरल सेवा क्षेत्रों में रखी गई हैं।'
  },
  latestComplaint: { en: 'Latest Complaint Update', ta: 'அண்மை புகார் புதுப்பிப்பு', hi: 'नवीनतम शिकायत अपडेट' },
  latestComplaintCopy: {
    en: 'The newest complaint status update from your account.',
    ta: 'உங்கள் கணக்கிலிருந்து புதிய புகார் நிலை புதுப்பிப்பு.',
    hi: 'आपके खाते की नवीनतम शिकायत स्थिति अपडेट।'
  },
  noComplaintUpdates: { en: 'No complaint updates found yet.', ta: 'இன்னும் புகார் புதுப்பிப்புகள் இல்லை.', hi: 'अभी तक कोई शिकायत अपडेट नहीं मिली।' },
  generalComplaint: { en: 'General complaint', ta: 'பொது புகார்', hi: 'सामान्य शिकायत' },
  latestUpdate: { en: 'Latest update', ta: 'அண்மை புதுப்பிப்பு', hi: 'नवीनतम अपडेट' },
  wardWatch: { en: 'Ward Complaint Watch', ta: 'வார்டு புகார் கண்காணிப்பு', hi: 'वार्ड शिकायत निगरानी' },
  wardWatchCopy: {
    en: 'Open complaints from your ward that still need action.',
    ta: 'உங்கள் வார்டில் இன்னும் நடவடிக்கை தேவைப்படும் திறந்த புகார்கள்.',
    hi: 'आपके वार्ड की वे खुली शिकायतें जिन पर अभी कार्रवाई बाकी है।'
  },
  loadingWardCount: { en: 'Loading ward count...', ta: 'வார்டு எண்ணிக்கை ஏற்றப்படுகிறது...', hi: 'वार्ड गिनती लोड हो रही है...' },
  wardOpen: { en: 'Open complaints in your ward', ta: 'உங்கள் வார்டில் திறந்த புகார்கள்', hi: 'आपके वार्ड की खुली शिकायतें' },
  wardNotMapped: { en: 'Ward is not mapped on this account', ta: 'இந்த கணக்கிற்கு வார்டு இணைக்கப்படவில்லை', hi: 'इस खाते से कोई वार्ड मैप नहीं है' },
  wardWatchInfo: {
    en: 'Citizens from the same ward may face similar service issues. This count gives a quick picture of your local complaint load.',
    ta: 'அதே வார்டை சேர்ந்த குடிமக்கள் ஒத்த சேவை சிக்கல்களை சந்திக்கலாம். இந்த எண்ணிக்கை உள்ளூர் புகார் அளவை விரைவாக காட்டுகிறது.',
    hi: 'एक ही वार्ड के नागरिक समान सेवा समस्याओं का सामना कर सकते हैं। यह संख्या स्थानीय शिकायत भार का त्वरित चित्र देती है।'
  },
  certificateProgress: { en: 'Certificate Progress Map', ta: 'சான்றிதழ் முன்னேற்ற வரைபடம்', hi: 'प्रमाणपत्र प्रगति मानचित्र' },
  certificateProgressCopy: {
    en: 'Latest certificate journey from submission to decision.',
    ta: 'சமர்ப்பிப்பிலிருந்து முடிவு வரை அண்மை சான்றிதழ் பயணம்.',
    hi: 'सबमिशन से निर्णय तक का नवीनतम प्रमाणपत्र सफर।'
  },
  noCertificates: { en: 'No certificate applications found yet.', ta: 'இன்னும் சான்றிதழ் விண்ணப்பங்கள் இல்லை.', hi: 'अभी तक कोई प्रमाणपत्र आवेदन नहीं मिला।' },
  serviceAreas: { en: 'Service Areas', ta: 'சேவை பகுதிகள்', hi: 'सेवा क्षेत्र' },
  serviceAreasCopy: {
    en: 'Dashboard, complaints, certificates, CAN registration, and announcements are all available to the citizen frontend.',
    ta: 'டாஷ்போர்டு, புகார்கள், சான்றிதழ்கள், கேன் பதிவு மற்றும் அறிவிப்புகள் அனைத்தும் குடிமக்கள் முன்பக்கத்தில் கிடைக்கின்றன.',
    hi: 'डैशबोर्ड, शिकायतें, प्रमाणपत्र, CAN पंजीकरण और घोषणाएं सभी नागरिक फ्रंटएंड में उपलब्ध हैं।'
  },
  dashboard: { en: 'Dashboard', ta: 'டாஷ்போர்டு', hi: 'डैशबोर्ड' },
  dashboardCardCopy: { en: 'Watch your local service activity and recent updates.', ta: 'உள்ளூர் சேவை செயல்பாடு மற்றும் அண்மை புதுப்பிப்புகளை பாருங்கள்.', hi: 'स्थानीय सेवा गतिविधि और हालिया अपडेट देखें।' },
  complaints: { en: 'Complaints', ta: 'புகார்கள்', hi: 'शिकायतें' },
  complaintsCardCopy: { en: 'Raise a complaint and review the ones you already submitted.', ta: 'புகார் அளித்து, ஏற்கனவே அளித்தவற்றை பாருங்கள்.', hi: 'शिकायत दर्ज करें और पहले से दी गई शिकायतें देखें।' },
  certificates: { en: 'Certificates', ta: 'சான்றிதழ்கள்', hi: 'प्रमाणपत्र' },
  certificatesCardCopy: { en: 'Apply for certificates and follow each approval stage.', ta: 'சான்றிதழ்களுக்கு விண்ணப்பித்து ஒவ்வொரு நிலையும் பின்தொடருங்கள்.', hi: 'प्रमाणपत्रों के लिए आवेदन करें और हर चरण को ट्रैक करें।' },
  canRegistration: { en: 'CAN Registration', ta: 'கேன் பதிவு', hi: 'CAN पंजीकरण' },
  canCardCopy: { en: 'Create or update your Citizen Access Number profile for faster service applications.', ta: 'வேகமான சேவை விண்ணப்பங்களுக்கு உங்கள் Citizen Access Number சுயவிவரத்தை உருவாக்கவும் அல்லது புதுப்பிக்கவும்.', hi: 'तेज़ सेवा आवेदनों के लिए अपना Citizen Access Number प्रोफाइल बनाएं या अपडेट करें।' },
  canRecovery: { en: 'Get CAN Number', ta: 'கேன் எண்ணைப் பெற', hi: 'CAN नंबर पाएँ' },
  canRecoveryCardCopy: { en: 'Already registered? Enter your Aadhaar number and fetch your CAN number again.', ta: 'ஏற்கனவே பதிவு செய்திருந்தால், உங்கள் ஆதார் எண்ணை உள்ளிட்டு கேன் எண்ணை மீண்டும் பெறலாம்.', hi: 'यदि आपने पहले से पंजीकरण किया है, तो अपना आधार नंबर दर्ज करके फिर से CAN नंबर प्राप्त करें।' },
  announcements: { en: 'Announcements', ta: 'அறிவிப்புகள்', hi: 'घोषणाएं' },
  announcementsCardCopy: { en: 'See the latest panchayat notices and service campaigns.', ta: 'அண்மை பஞ்சாயத்து அறிவிப்புகள் மற்றும் சேவை பிரச்சாரங்களை பாருங்கள்.', hi: 'नवीनतम पंचायत नोटिस और सेवा अभियानों को देखें।' },
  latestAnnouncements: { en: 'Latest Announcements', ta: 'அண்மை அறிவிப்புகள்', hi: 'नवीनतम घोषणाएं' },
  latestAnnouncementsCopy: { en: 'Important public notices surfaced directly on the citizen dashboard.', ta: 'முக்கிய பொது அறிவிப்புகள் குடிமக்கள் டாஷ்போர்டில் நேரடியாக காட்டப்படுகின்றன.', hi: 'महत्वपूर्ण सार्वजनिक सूचनाएं सीधे नागरिक डैशबोर्ड पर दिखाई जाती हैं।' },
  complaintOverview: { en: 'Complaint Overview', ta: 'புகார் பார்வை', hi: 'शिकायत अवलोकन' },
  complaintOverviewCitizenCopy: { en: 'A quick summary of complaint activity connected to your dashboard data.', ta: 'உங்கள் டாஷ்போர்டு தரவுடன் தொடர்புடைய புகார் செயல்பாட்டின் விரைவு சுருக்கம்.', hi: 'आपके डैशबोर्ड डेटा से जुड़ी शिकायत गतिविधि का त्वरित सारांश।' },
  complaintOverviewMainCopy: { en: 'Summary of current complaint workload across the panchayat system.', ta: 'பஞ்சாயத்து அமைப்பில் உள்ள தற்போதைய புகார் பணிச்சுமையின் சுருக்கம்.', hi: 'पूरे पंचायत सिस्टम में वर्तमान शिकायत कार्यभार का सारांश।' },
  totalComplaints: { en: 'Total Complaints', ta: 'மொத்த புகார்கள்', hi: 'कुल शिकायतें' },
  raised: { en: 'Raised', ta: 'சமர்ப்பிக்கப்பட்டது', hi: 'दर्ज' },
  inProgress: { en: 'In Progress', ta: 'முன்னேற்றத்தில்', hi: 'प्रगति में' },
  resolved: { en: 'Resolved', ta: 'தீர்க்கப்பட்டது', hi: 'समाधान हुआ' },
  certificateOverview: { en: 'Certificate Overview', ta: 'சான்றிதழ் பார்வை', hi: 'प्रमाणपत्र अवलोकन' },
  certificateOverviewCopy: { en: 'Current processing status for service certificates and approvals.', ta: 'சேவை சான்றிதழ்கள் மற்றும் அனுமதிகளின் தற்போதைய செயலாக்க நிலை.', hi: 'सेवा प्रमाणपत्रों और अनुमोदनों की वर्तमान प्रक्रिया स्थिति।' },
  totalCertificates: { en: 'Total Certificates', ta: 'மொத்த சான்றிதழ்கள்', hi: 'कुल प्रमाणपत्र' },
  pending: { en: 'Pending', ta: 'நிலுவையில்', hi: 'लंबित' },
  verified: { en: 'Verified', ta: 'சரிபார்க்கப்பட்டது', hi: 'सत्यापित' },
  approved: { en: 'Approved', ta: 'அனுமதிக்கப்பட்டது', hi: 'स्वीकृत' },
  complaintsPerWard: { en: 'Complaints Per Ward', ta: 'வார்டுவாரி புகார்கள்', hi: 'वार्ड अनुसार शिकायतें' },
  complaintsPerWardCopy: { en: 'Bar view of the most active wards in the current dashboard dataset.', ta: 'தற்போதைய டாஷ்போர்டு தரவில் அதிக செயல்பாடு உள்ள வார்டுகளின் பட்டை பார்வை.', hi: 'वर्तमान डैशबोर्ड डेटा में सबसे सक्रिय वार्डों का बार दृश्य।' },
  noWardData: { en: 'No ward data available yet.', ta: 'இன்னும் வார்டு தரவு இல்லை.', hi: 'अभी वार्ड डेटा उपलब्ध नहीं है।' },
  statusDistribution: { en: 'Status Distribution', ta: 'நிலை பிரிவு', hi: 'स्थिति वितरण' },
  statusDistributionCopy: { en: 'Pie view of complaint status mix for this dashboard period.', ta: 'இந்த காலப்பகுதிக்கான புகார் நிலை கலவையின் பை பார்வை.', hi: 'इस डैशबोर्ड अवधि के लिए शिकायत स्थिति मिश्रण का पाई दृश्य।' },
  activeCases: { en: 'Active Cases', ta: 'செயலில் உள்ள புகார்கள்', hi: 'सक्रिय मामले' },
  activeCasesCopy: { en: 'Complaints currently in raised or in-progress stages.', ta: 'சமர்ப்பிக்கப்பட்ட அல்லது முன்னேற்றத்தில் உள்ள புகார்கள்.', hi: 'जो शिकायतें अभी दर्ज या प्रगति में हैं।' },
  slaBreached: { en: 'SLA Breached', ta: 'SLA மீறல்', hi: 'SLA उल्लंघन' },
  slaBreachedCopy: { en: 'Complaints that crossed the SLA deadline.', ta: 'SLA காலக்கெடுவை கடந்த புகார்கள்.', hi: 'जो शिकायतें SLA समय सीमा पार कर गई हैं।' },
  overdueOpenCopy: { en: 'Open complaints that are past their expected timeline.', ta: 'எதிர்பார்க்கப்பட்ட காலவரம்பை கடந்த திறந்த புகார்கள்.', hi: 'वे खुली शिकायतें जो अपेक्षित समय सीमा पार कर चुकी हैं।' },
  total: { en: 'Total', ta: 'மொத்தம்', hi: 'कुल' },
  recentComplaints: { en: 'Recent Complaints', ta: 'அண்மை புகார்கள்', hi: 'हाल की शिकायतें' },
  recentComplaintsCitizenCopy: { en: 'Your latest complaint updates with ward and resolution status visibility.', ta: 'வார்டு மற்றும் தீர்வு நிலை தெளிவுடன் உங்கள் அண்மை புகார் புதுப்பிப்புகள்.', hi: 'आपकी हाल की शिकायत अपडेट वार्ड और समाधान स्थिति के साथ।' },
  recentComplaintsMainCopy: { en: 'Latest complaint updates with ward and resolution status visibility.', ta: 'வார்டு மற்றும் தீர்வு நிலை தெளிவுடன் அண்மை புகார் புதுப்பிப்புகள்.', hi: 'हाल की शिकायत अपडेट वार्ड और समाधान स्थिति के साथ।' },
  loadingDashboard: { en: 'Loading dashboard data...', ta: 'டாஷ்போர்டு தரவு ஏற்றப்படுகிறது...', hi: 'डैशबोर्ड डेटा लोड हो रहा है...' },
  noRecentComplaints: { en: 'No recent complaints found.', ta: 'அண்மை புகார்கள் இல்லை.', hi: 'हाल की शिकायतें नहीं मिलीं।' },
  title: { en: 'Title', ta: 'தலைப்பு', hi: 'शीर्षक' },
  category: { en: 'Category', ta: 'வகை', hi: 'श्रेणी' },
  status: { en: 'Status', ta: 'நிலை', hi: 'स्थिति' },
  ward: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  date: { en: 'Date', ta: 'தேதி', hi: 'तारीख' },
  recentCertificates: { en: 'Recent Certificates', ta: 'அண்மை சான்றிதழ்கள்', hi: 'हाल के प्रमाणपत्र' },
  recentCertificatesCitizenCopy: { en: 'Your recent certificate applications and their processing status.', ta: 'உங்கள் அண்மை சான்றிதழ் விண்ணப்பங்கள் மற்றும் அவற்றின் செயலாக்க நிலை.', hi: 'आपके हाल के प्रमाणपत्र आवेदन और उनकी प्रक्रिया स्थिति।' },
  recentCertificatesMainCopy: { en: 'Latest certificate applications and their verification progress.', ta: 'அண்மை சான்றிதழ் விண்ணப்பங்கள் மற்றும் அவற்றின் சரிபார்ப்பு முன்னேற்றம்.', hi: 'हाल के प्रमाणपत्र आवेदन और उनकी सत्यापन प्रगति।' },
  noRecentCertificates: { en: 'No recent certificate applications found.', ta: 'அண்மை சான்றிதழ் விண்ணப்பங்கள் இல்லை.', hi: 'हाल के प्रमाणपत्र आवेदन नहीं मिले।' },
  applicant: { en: 'Applicant', ta: 'விண்ணப்பதாரர்', hi: 'आवेदक' },
  certificate: { en: 'Certificate', ta: 'சான்றிதழ்', hi: 'प्रमाणपत्र' },
  adminActions: { en: 'Admin Actions', ta: 'நிர்வாக நடவடிக்கைகள்', hi: 'एडमिन क्रियाएं' },
  managementActions: { en: 'Management Actions', ta: 'நிர்வமை நடவடிக்கைகள்', hi: 'प्रबंधन क्रियाएं' },
  adminActionsCopy: { en: 'Quick access to citizen and hierarchy creation tools for administrators.', ta: 'நிர்வாகிகளுக்கான குடிமக்கள் மற்றும் அடுக்கு உருவாக்க கருவிகளுக்கு விரைவு அணுகல்.', hi: 'प्रशासकों के लिए नागरिक और हायरार्की निर्माण टूल्स की त्वरित पहुंच।' },
  managementActionsCopy: { en: 'Quick access to citizen and hierarchy creation tools for local managers.', ta: 'உள்ளூர் மேலாளர்களுக்கான குடிமக்கள் மற்றும் அடுக்கு உருவாக்க கருவிகளுக்கு விரைவு அணுகல்.', hi: 'स्थानीय प्रबंधकों के लिए नागरिक और हायरार्की निर्माण टूल्स की त्वरित पहुंच।' },
  superAdminControl: { en: 'Super Admin Control', ta: 'சூப்பர் அட்மின் கட்டுப்பாடு', hi: 'सुपर एडमिन नियंत्रण' },
  superAdminControlCopy: { en: 'Create system-wide admins and higher hierarchy roles from a dedicated control page.', ta: 'தனிப்பட்ட கட்டுப்பாட்டு பக்கத்தில் இருந்து அமைப்பு முழுவதும் நிர்வாகிகள் மற்றும் உயர் அடுக்கு பங்குகளை உருவாக்கலாம்.', hi: 'समर्पित पेज से सिस्टम-वाइड एडमिन और उच्च हायरार्की रोल बनाएं।' },
  openSuperAdmin: { en: 'Open Super Admin Page', ta: 'சூப்பர் அட்மின் பக்கத்தை திற', hi: 'सुपर एडमिन पेज खोलें' },
  citizenManagement: { en: 'Citizen Management', ta: 'குடிமக்கள் நிர்வமை', hi: 'नागरिक प्रबंधन' },
  citizenManagementCopy: { en: 'Create and manage citizens with dropdown-based location mapping.', ta: 'இடம் சார்ந்த தேர்வுகளுடன் குடிமக்களை உருவாக்கி நிர்வகிக்கவும்.', hi: 'लोकेशन मैपिंग के साथ नागरिक बनाएं और प्रबंधित करें।' },
  openCitizen: { en: 'Open Citizen Page', ta: 'குடிமக்கள் பக்கத்தை திற', hi: 'नागरिक पेज खोलें' },
  hierarchyManagement: { en: 'Hierarchy Management', ta: 'அடுக்கு நிர்வமை', hi: 'हायरार्की प्रबंधन' },
  hierarchyManagementCopy: { en: 'Create managers, officers, field roles, and users with role-aware dropdown rules.', ta: 'பங்கு அடிப்படையிலான விதிகளுடன் மேலாளர்கள், அதிகாரிகள், புல பணியாளர்கள் மற்றும் பயனர்களை உருவாக்கவும்.', hi: 'रोल-आधारित नियमों के साथ मैनेजर, अधिकारी, फील्ड रोल और यूजर बनाएं।' },
  openHierarchy: { en: 'Open Hierarchy Page', ta: 'அடுக்கு பக்கத்தை திற', hi: 'हायरार्की पेज खोलें' },
  loadingUsers: { en: 'Loading users...', ta: 'பயனர்கள் ஏற்றப்படுகிறது...', hi: 'यूजर लोड हो रहे हैं...' },
  noManagedAccounts: { en: 'No managed accounts found for this hierarchy level.', ta: 'இந்த அடுக்கு நிலைக்கு நிர்வகிக்கப்படும் கணக்குகள் இல்லை.', hi: 'इस स्तर के लिए कोई प्रबंधित खाते नहीं मिले।' },
  name: { en: 'Name', ta: 'பெயர்', hi: 'नाम' },
  role: { en: 'Role', ta: 'பங்கு', hi: 'भूमिका' },
  phone: { en: 'Phone', ta: 'தொலைபேசி', hi: 'फ़ोन' },
  email: { en: 'Email', ta: 'மின்னஞ்சல்', hi: 'ईमेल' },
  action: { en: 'Action', ta: 'செயல்', hi: 'क्रिया' },
  delete: { en: 'Delete', ta: 'நீக்கு', hi: 'हटाएं' },
  myOpenComplaints: { en: 'My Open Complaints', ta: 'எனது திறந்த புகார்கள்', hi: 'मेरी खुली शिकायतें' },
  myOpenComplaintsHint: { en: 'Recent complaints still in progress', ta: 'இன்னும் முன்னேற்றத்தில் உள்ள அண்மை புகார்கள்', hi: 'हाल की शिकायतें जो अभी प्रगति में हैं' },
  myCertificates: { en: 'My Certificates', ta: 'எனது சான்றிதழ்கள்', hi: 'मेरे प्रमाणपत्र' },
  myCertificatesHint: { en: 'Submitted certificate applications', ta: 'சமர்ப்பித்த சான்றிதழ் விண்ணப்பங்கள்', hi: 'जमा किए गए प्रमाणपत्र आवेदन' },
  announcementsHint: { en: 'Latest public updates', ta: 'அண்மை பொது புதுப்பிப்புகள்', hi: 'नवीनतम सार्वजनिक अपडेट' },
  submitted: { en: 'Submitted', ta: 'சமர்ப்பித்தது', hi: 'जमा किया' },
  review: { en: 'Review', ta: 'பரிசீலனை', hi: 'समीक्षा' },
  rejected: { en: 'Rejected', ta: 'நிராகரிக்கப்பட்டது', hi: 'अस्वीकृत' },
  awaitingUpdate: { en: 'Awaiting update', ta: 'புதுப்பிப்புக்காக காத்திருக்கிறது', hi: 'अपडेट की प्रतीक्षा में' },
  unassigned: { en: 'Unassigned', ta: 'ஒதுக்கப்படாதது', hi: 'अनअसाइन्ड' }
  , complaintIntelligence: { en: 'Complaint Intelligence', ta: 'புகார் நுண்ணறிவு', hi: 'शिकायत इंटेलिजेंस' },
  complaintIntelligenceCopy: { en: 'Ward concentration, hotspot risk, and SLA pressure using live complaint records.', ta: 'நேரடி புகார் பதிவுகளை பயன்படுத்தி வார்டு திரள், அதிக பாதிப்பு ஆபத்து மற்றும் SLA அழுத்தம்.', hi: 'लाइव शिकायत रिकॉर्ड के आधार पर वार्ड एकाग्रता, हॉटस्पॉट जोखिम और SLA दबाव।' },
  hotspotWard: { en: 'Most-Affected Ward', ta: 'அதிகமாக பாதிக்கப்பட்ட வார்டு', hi: 'सबसे अधिक प्रभावित वार्ड' },
  hotspotWardCopy: { en: 'The ward currently carrying the highest active complaint load.', ta: 'தற்போது அதிக செயலில் உள்ள புகார் சுமையை சுமக்கும் வார்டு.', hi: 'वह वार्ड जिसपर अभी सबसे अधिक सक्रिय शिकायत भार है।' },
  slaBreachSummary: { en: 'SLA Breach Summary', ta: 'SLA மீறல் சுருக்கம்', hi: 'SLA उल्लंघन सारांश' },
  overdueOpen: { en: 'Overdue Open Complaints', ta: 'காலாவதி கடந்த திறந்த புகார்கள்', hi: 'समय सीमा पार खुली शिकायतें' }
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  selectedComplaintId: number | string | null = null;
  selectedCertificateId: number | string | null = null;
  selectedRowId: number | string | null = null;
  complaintStats = { total: 0, raised: 0, progress: 0, resolved: 0 };
  certificateStats: CertificateDashboardCounts = {
    total: 0,
    pending: 0,
    verified: 0,
    approved: 0,
    issued: 0,
    rejected: 0
  };
  recentComplaints: Complaint[] = [];
  recentCertificates: any[] = [];
  myComplaints: Complaint[] = [];
  complaintIntelligence: ComplaintIntelligenceSummary = {
    totalActiveComplaints: 0,
    slaBreachedCount: 0,
    overdueOpenCount: 0,
    hotspotWard: null,
    complaintsByWard: []
  };
  complaintsPerWard: DashboardChartItem[] = [];
  complaintStatusDistribution: DashboardChartItem[] = [];
  certificateStatusDistribution: DashboardChartItem[] = [];
  managedUsers: ManagedUser[] = [];
  currentCitizen: ManagedUser | null = null;
  announcements: AnnouncementItem[] = [];
  wardOpenComplaintCount = 0;
  wardComplaintLoading = false;
  myCertificates: CertificateApplication[] = [];
  latestCertificate: CertificateApplication | null = null;
  latestComplaint: Complaint | null = null;
  citizenDashboardMessage = '';
  loading = false;
  usersLoading = false;
  message = '';
  userMessage = '';
  userMessageTone: 'info' | 'success' | 'error' = 'info';

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private complaintService: ComplaintService,
    private certificateService: CertificateService,
    private announcementService: AnnouncementService,
    public language: LanguageService,
    public session: SessionService,
    private apiMessage: ApiMessageService,
    public router: Router,
    private readonly feedback: UiFeedbackService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAnnouncements();
    this.loadDashboard();
    if (!this.isCitizen) {
      this.loadComplaintIntelligence();
    }

    if (this.isCitizen) {
      this.loadCitizenProfile();
    }

    if (this.isAdmin) {
      this.loadUsers();
    }
  }

  get isCitizen() {
    return this.session.isCitizenGroup;
  }

  get isAdmin() {
    return this.session.canManageUsers;
  }

  get managementSectionTitle() {
    return this.session.canUseSuperAdminControls || this.session.rawRole === 'ADMIN'
      ? this.t('adminActions')
      : this.t('managementActions');
  }

  get managementSectionSubtitle() {
    return this.session.canUseSuperAdminControls || this.session.rawRole === 'ADMIN'
      ? this.t('adminActionsCopy')
      : this.t('managementActionsCopy');
  }

  get dashboardTitle() {
    return this.isCitizen ? this.t('citizenDashboardTitle') : this.t('mainDashboardTitle');
  }

  get dashboardSubtitle() {
    return this.isCitizen ? this.t('citizenDashboardSubtitle') : this.t('mainDashboardSubtitle');
  }

  get heroEyebrow() {
    return this.isCitizen ? this.t('citizenServices') : this.t('governanceHub');
  }

  get heroTitle() {
    return this.isCitizen ? this.t('citizenHeroTitle') : this.t('mainHeroTitle');
  }

  get heroCopy() {
    return this.isCitizen ? this.t('citizenHeroCopy') : this.t('mainHeroCopy');
  }

  get latestCertificateSteps() {
    return this.latestCertificate ? this.getCertificateProgressSteps(this.latestCertificate) : [];
  }

  get latestComplaintUpdatedAt() {
    return this.latestComplaint?.updatedAt || this.latestComplaint?.createdAt || null;
  }

  get citizenQuickStats() {
    return [
      {
        label: this.t('myOpenComplaints'),
        value: this.myComplaints.filter((complaint) => !this.isComplaintClosed(complaint.status)).length,
        hint: this.t('myOpenComplaintsHint'),
        tone: 'teal'
      },
      {
        label: `Ward ${this.currentCitizen?.wardName || this.currentCitizen?.wardId || this.session.wardId || '-'} ${this.t('wardOpen')}`,
        value: this.wardOpenComplaintCount,
        hint: this.t('wardWatchCopy'),
        tone: 'amber'
      },
      {
        label: this.t('myCertificates'),
        value: this.certificateStats.total,
        hint: this.t('myCertificatesHint'),
        tone: 'blue'
      },
      {
        label: this.t('announcements'),
        value: this.announcements.length,
        hint: this.t('announcementsHint'),
        tone: 'slate'
      }
    ];
  }

  get hotspotWardName() {
    return this.complaintIntelligence.hotspotWard?.wardName || this.t('unassigned');
  }

  get dashboardStatCards() {
    return [
      {
        label: this.t('totalComplaints'),
        value: this.complaintStats.total,
        hint: this.t('complaints'),
        action: () => this.openComplaintArea()
      },
      {
        label: this.t('raised'),
        value: this.complaintStats.raised,
        hint: this.t('statusDistribution'),
        action: () => this.openComplaintArea()
      },
      {
        label: this.t('inProgress'),
        value: this.complaintStats.progress,
        hint: this.t('complaintIntelligence'),
        action: () => this.openComplaintArea()
      },
      {
        label: this.t('resolved'),
        value: this.complaintStats.resolved,
        hint: this.t('recentComplaints'),
        action: () => this.openComplaintArea()
      }
    ];
  }

  get complaintIntelligenceCards() {
    return [
      {
        label: this.t('activeCases'),
        value: this.complaintIntelligence.totalActiveComplaints,
        hint: this.t('activeCasesCopy')
      },
      {
        label: this.t('slaBreached'),
        value: this.complaintIntelligence.slaBreachedCount,
        hint: this.t('slaBreachedCopy')
      },
      {
        label: this.t('overdueOpen'),
        value: this.complaintIntelligence.overdueOpenCount,
        hint: this.t('overdueOpenCopy')
      },
      {
        label: this.t('hotspotWard'),
        value: this.hotspotWardName,
        hint: this.t('hotspotWardCopy')
      }
    ];
  }

  get certificateOverviewCards() {
    return [
      {
        label: this.t('totalCertificates'),
        value: this.certificateStats.total,
        hint: this.t('certificateOverviewCopy')
      },
      {
        label: this.t('pending'),
        value: this.certificateStats.pending,
        hint: this.t('pendingCopy')
      },
      {
        label: this.t('verified'),
        value: this.certificateStats.verified,
        hint: this.t('verifiedCopy')
      },
      {
        label: this.t('approved'),
        value: this.certificateStats.approved,
        hint: this.t('approvedCopy')
      },
      {
        label: 'Issued',
        value: this.certificateStats.issued,
        hint: 'Certificates issued to citizens.'
      }
    ];
  }

  t(key: string) {
    const language = this.language.currentLanguage;
    return DASHBOARD_TEXT[key]?.[language] ?? DASHBOARD_TEXT[key]?.en ?? key;
  }

  loadDashboard() {
    this.loading = true;
    this.message = '';

    this.dashboardService.getSummary().subscribe({
      next: (response) => {
        console.log('DASHBOARD DATA:', response);
        this.complaintStats = response.complaintCounts ?? this.complaintStats;
        this.certificateStats = {
          total: response.totalCertificates ?? response.certificateCounts?.total ?? 0,
          pending: response.pendingCertificates ?? response.certificateCounts?.pending ?? 0,
          verified: response.verifiedCertificates ?? response.certificateCounts?.verified ?? 0,
          approved: response.approvedCertificates ?? response.certificateCounts?.approved ?? 0,
          issued: response.issuedCertificates ?? response.certificateCounts?.issued ?? 0,
          rejected: response.certificateCounts?.rejected ?? 0
        };
        this.recentComplaints = response.recentComplaints ?? [];
        this.recentCertificates = response.recentCertificates ?? [];
        this.selectedComplaintId =
          this.recentComplaints.find((item) => item.id === this.selectedComplaintId)?.id ?? this.recentComplaints[0]?.id ?? null;
        this.selectedCertificateId =
          this.recentCertificates.find((item) => item.id === this.selectedCertificateId)?.id ?? this.recentCertificates[0]?.id ?? null;
        this.selectedRowId = this.selectedComplaintId != null ? `complaint-${this.selectedComplaintId}` : this.selectedCertificateId != null ? `certificate-${this.selectedCertificateId}` : null;
        this.complaintsPerWard = response.complaintsPerWard ?? response.wardStats ?? [];
        this.complaintStatusDistribution =
          response.complaintStatusDistribution ?? [];
        this.certificateStatusDistribution =
          response.certificateStatusDistribution ?? response.statusDistribution ?? [];
        this.complaintIntelligence = {
          ...this.complaintIntelligence,
          totalActiveComplaints: response.activeCases ?? this.complaintIntelligence.totalActiveComplaints,
          slaBreachedCount: response.slaBreached ?? this.complaintIntelligence.slaBreachedCount
        };
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load dashboard data.');
      }
    });
  }

  openComplaintArea() {
    this.router.navigateByUrl(this.session.complaintHomeRoute);
  }

  openCertificateArea() {
    this.router.navigateByUrl(this.session.certificateHomeRoute);
  }

  openCanRegistration() {
    this.router.navigateByUrl('/can/register');
  }

  openCanRecovery() {
    this.router.navigateByUrl('/can/recover');
  }

  openAnnouncements() {
    this.router.navigateByUrl('/announcements');
  }

  refreshQuickOverview() {
    this.loadDashboard();
    this.loadAnnouncements();
    if (this.isCitizen) {
      this.loadCitizenProfile();
    }
  }

  refreshComplaintOverview() {
    this.loadDashboard();
    if (!this.isCitizen) {
      this.loadComplaintIntelligence();
    }
  }

  refreshCertificateOverview() {
    this.loadDashboard();
  }

  refreshWardOverview() {
    if (this.isCitizen) {
      this.loadCitizenProfile();
    }
  }

  refreshCertificateProgress() {
    if (this.isCitizen) {
      this.loadDashboard();
    }
  }

  loadUsers() {
    this.usersLoading = true;
    this.userMessage = '';

    this.authService.getAllUsers().subscribe({
      next: (users) => {
        const visibleRoles = this.getVisibleManagedRoles();
        this.managedUsers = users.filter((user) => visibleRoles.includes((user.role || '').toUpperCase()));
        this.usersLoading = false;
      },
      error: (error) => {
        this.usersLoading = false;
        this.userMessageTone = 'error';
        this.userMessage = this.apiMessage.getErrorMessage(error, 'Unable to load users for admin management.');
      }
    });
  }

  openCitizenManagement() {
    this.router.navigateByUrl('/dashboard/admin/citizens');
  }

  openOfficerManagement() {
    this.router.navigateByUrl('/dashboard/admin/officers');
  }

  openSuperAdminManagement() {
    this.router.navigateByUrl('/dashboard/super-admin');
  }

  deleteManagedUser(user: ManagedUser) {
    this.feedback
      .confirm({
        title: 'Delete user',
        message: `Delete ${this.formatUserRole(user.role)} "${user.name}"?`,
        confirmLabel: 'Delete',
        tone: 'danger'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.authService.deleteUser(user.id).subscribe({
          next: (response) => {
            this.userMessageTone = 'success';
            this.userMessage = this.apiMessage.getSuccessMessage(response, 'User deleted successfully.');
            this.feedback.success(this.userMessage, 'User deleted');
            this.loadUsers();
          },
          error: (error) => {
            this.userMessageTone = 'error';
            this.userMessage = this.apiMessage.getErrorMessage(error, 'Unable to delete the selected user.');
            this.feedback.error(this.userMessage, 'Delete failed');
          }
        });
      });
  }

  formatStatus(status: string) {
    const key = `status.${status}` as keyof typeof DASHBOARD_TEXT;
    return DASHBOARD_TEXT[key]?.[this.language.currentLanguage] ?? status.replace(/_/g, ' ');
  }

  formatCertificateType(value: string) {
    return value ? value.charAt(0) + value.slice(1).toLowerCase() : this.t('certificate');
  }

  formatUserRole(role: string) {
    const normalized = (role || '').toUpperCase();
    if (normalized === 'STAFF') {
      return 'Officer';
    }

    return normalized ? normalized.charAt(0) + normalized.slice(1).toLowerCase() : 'User';
  }

  private getVisibleManagedRoles() {
    if (this.session.canUseSuperAdminControls) {
      return ['ADMIN', 'PANCHAYAT_ADMIN', 'MANAGER', 'VERIFIER', 'STAFF', 'WORKER', 'SERVICE', 'COLLECTOR', 'VOLUNTEER', 'USER', 'CITIZEN'];
    }

    if (this.session.rawRole === 'ADMIN' || this.session.rawRole === 'PANCHAYAT_ADMIN') {
      return ['PANCHAYAT_ADMIN', 'MANAGER', 'VERIFIER', 'STAFF', 'WORKER', 'SERVICE', 'COLLECTOR', 'VOLUNTEER', 'USER', 'CITIZEN'];
    }

    if (this.session.rawRole === 'MANAGER') {
      return ['STAFF', 'WORKER', 'SERVICE', 'COLLECTOR', 'VOLUNTEER', 'USER', 'CITIZEN'];
    }

    return ['CITIZEN'];
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'VERIFIED':
        return 'status-verified';
      case 'APPROVED':
      case 'RESOLVED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      case 'ASSIGNED':
      case 'IN_PROGRESS':
      case 'MANAGER_REVIEWED':
        return 'status-progress';
      default:
        return 'status-pending';
    }
  }

  get complaintWardChart() {
    const max = Math.max(...this.complaintsPerWard.map((item) => item.value), 1);
    return this.complaintsPerWard.map((item) => ({
      ...item,
      count: item.value,
      value: `${Math.max((item.value / max) * 100, 12)}%`
    }));
  }

  get complaintStatusChart() {
    const colors: Record<string, string> = {
      Pending: '#f2b566',
      Verified: '#6cb4ee',
      Approved: '#4d9f70',
      Issued: '#2563eb'
    };

    const total = this.certificateStatusDistribution.reduce((sum, item) => sum + item.value, 0);
    let start = 0;

    const items = this.certificateStatusDistribution
      .filter((item) => item.value > 0)
      .map((item) => {
        const portion = total ? (item.value / total) * 100 : 0;
        const segment = {
          ...item,
          color: colors[item.label] ?? '#95a5a6',
          count: item.value,
          percent: total ? Math.round((item.value / total) * 100) : 0,
          start,
          end: start + portion
        };
        start += portion;
        return segment;
      });

    const gradient = items.length
      ? `conic-gradient(${items.map((item) => `${item.color} ${item.start}% ${item.end}%`).join(', ')})`
      : 'conic-gradient(#dfe9e3 0% 100%)';

    return { total, items, gradient };
  }

  formatDate(value?: string | null) {
    if (!value) {
      return this.t('awaitingUpdate');
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  private loadWardComplaintSummary() {
    const wardId = this.currentCitizen?.wardId || this.session.wardId;
    if (!wardId) {
      this.wardComplaintLoading = false;
      return;
    }

    this.wardComplaintLoading = true;

    this.complaintService.getByWard(wardId).subscribe({
      next: (complaints) => {
        this.wardOpenComplaintCount = complaints.filter((complaint) => !this.isComplaintClosed(complaint.status)).length;
        this.wardComplaintLoading = false;
      },
      error: () => {
        this.wardComplaintLoading = false;
      }
    });
  }

  private loadCitizenProfile() {
    this.authService.getUserById(this.session.userId).subscribe({
      next: (user) => {
        this.currentCitizen = user;
        this.loadWardComplaintSummary();
      },
      error: () => {
        this.currentCitizen = null;
        this.loadWardComplaintSummary();
      }
    });
  }

  private loadCitizenCertificates() {
    this.certificateService.getMyCertificates(this.session.userId).subscribe({
      next: (certificates) => {
        this.myCertificates = certificates;
        this.latestCertificate = [...certificates].sort((left, right) => {
          const leftTime = new Date(left.appliedDate || 0).getTime();
          const rightTime = new Date(right.appliedDate || 0).getTime();
          return rightTime - leftTime || right.id - left.id;
        })[0] ?? null;
      },
      error: () => {
        this.myCertificates = [];
        this.latestCertificate = null;
        this.citizenDashboardMessage = 'Certificate progress is unavailable right now.';
      }
    });
  }

  private loadCitizenDashboardData() {
    let pendingRequests = 2;

    const completeLoad = () => {
      pendingRequests -= 1;
      if (pendingRequests <= 0) {
        this.loading = false;
        this.cdr.detectChanges();
      }
    };

    this.complaintService.getByCitizen(this.session.userId).subscribe({
      next: (complaints) => {
        const orderedComplaints = [...complaints].sort((left, right) => {
          const leftTime = new Date(left.updatedAt || left.createdAt || 0).getTime();
          const rightTime = new Date(right.updatedAt || right.createdAt || 0).getTime();
          return rightTime - leftTime || right.id - left.id;
        });

        this.myComplaints = orderedComplaints;
        this.latestComplaint = orderedComplaints[0] ?? null;
        this.recentComplaints = orderedComplaints.slice(0, 5);
        this.selectedComplaintId =
          this.recentComplaints.find((item) => item.id === this.selectedComplaintId)?.id ?? this.recentComplaints[0]?.id ?? null;
        if (this.selectedComplaintId != null) {
          this.selectedRowId = `complaint-${this.selectedComplaintId}`;
        }
        this.complaintStats = {
          total: orderedComplaints.length,
          raised: orderedComplaints.filter((complaint) => complaint.status === 'RAISED').length,
          progress: orderedComplaints.filter((complaint) =>
            ['VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'ESCALATED', 'SLA_BREACHED'].includes(complaint.status)
          ).length,
          resolved: orderedComplaints.filter((complaint) => ['RESOLVED', 'CLOSED'].includes(complaint.status)).length
        };
        this.complaintIntelligence = this.buildComplaintIntelligence(orderedComplaints);
        this.complaintsPerWard = this.buildComplaintWardChart(orderedComplaints);
        this.complaintStatusDistribution = this.buildComplaintStatusChart(orderedComplaints);
        completeLoad();
      },
      error: (error) => {
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load your complaint dashboard data.');
        this.myComplaints = [];
        this.latestComplaint = null;
        this.recentComplaints = [];
        this.complaintIntelligence = {
          totalActiveComplaints: 0,
          slaBreachedCount: 0,
          overdueOpenCount: 0,
          hotspotWard: null,
          complaintsByWard: []
        };
        this.complaintsPerWard = [];
        this.complaintStatusDistribution = [];
        completeLoad();
      }
    });

    this.certificateService.getMyCertificates(this.session.userId).subscribe({
      next: (certificates) => {
        const orderedCertificates = [...certificates].sort((left, right) => {
          const leftTime = this.getCertificateLatestUpdateTime(left);
          const rightTime = this.getCertificateLatestUpdateTime(right);
          return rightTime - leftTime || right.id - left.id;
        });

        this.myCertificates = orderedCertificates;
        this.latestCertificate = orderedCertificates[0] ?? null;
        this.recentCertificates = orderedCertificates.slice(0, 5);
        this.selectedCertificateId =
          this.recentCertificates.find((item) => item.id === this.selectedCertificateId)?.id ?? this.recentCertificates[0]?.id ?? null;
        if (this.selectedCertificateId != null && this.selectedRowId == null) {
          this.selectedRowId = `certificate-${this.selectedCertificateId}`;
        }
        this.certificateStats = {
          total: orderedCertificates.length,
          pending: orderedCertificates.filter((item) => item.status === 'PENDING').length,
          verified: orderedCertificates.filter((item) => item.status === 'VERIFIED').length,
          approved: orderedCertificates.filter((item) => item.status === 'APPROVED').length,
          issued: orderedCertificates.filter((item) => item.status === 'ISSUED').length,
          rejected: orderedCertificates.filter((item) => item.status === 'REJECTED').length
        };
        completeLoad();
      },
      error: (error) => {
        this.citizenDashboardMessage = this.apiMessage.getErrorMessage(
          error,
          'Certificate progress is unavailable right now.'
        );
        this.myCertificates = [];
        this.latestCertificate = null;
        this.recentCertificates = [];
        completeLoad();
      }
    });
  }

  private loadReviewerDashboardData() {
    const complaintsRequest = this.complaintService.loadForManagement({ page: 0, size: 50 });
    const certificatesRequest =
      this.session.rawRole === 'VERIFIER'
        ? forkJoin({
            assigned: this.certificateService.getVerifierAssignedCertificates(this.session.userId),
            pending: this.certificateService.getVerifierPendingCertificates(this.session.userId)
          })
        : forkJoin({
            assigned: this.certificateService.getManagerReviewCertificates(),
            pending: this.certificateService.getManagerReviewCertificates()
          });

    forkJoin({
      complaints: complaintsRequest,
      certificates: certificatesRequest
    }).subscribe({
      next: ({ complaints, certificates }) => {
        const orderedComplaints = [...complaints].sort((left, right) => {
          const leftTime = new Date(left.updatedAt || left.createdAt || 0).getTime();
          const rightTime = new Date(right.updatedAt || right.createdAt || 0).getTime();
          return rightTime - leftTime || right.id - left.id;
        });

        const reviewerCertificates = this.mergeCertificates(certificates.assigned, certificates.pending);

        this.complaintStats = this.buildComplaintStats(orderedComplaints);
        this.recentComplaints = orderedComplaints.slice(0, 5);
        this.complaintsPerWard = this.buildComplaintWardChart(orderedComplaints);
        this.complaintStatusDistribution = this.buildComplaintStatusChart(orderedComplaints);

        this.certificateStats = this.buildCertificateStats(reviewerCertificates);
        this.recentCertificates = reviewerCertificates.slice(0, 5);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load reviewer dashboard data.');
      }
    });
  }

  private loadComplaintIntelligence() {
    this.complaintService.getIntelligenceSummary().subscribe({
      next: (summary) => {
        this.complaintIntelligence = summary;
        this.complaintsPerWard = (summary.complaintsByWard ?? []).map((item) => ({
          label: item.wardName?.trim() || (item.wardId ? `Ward ${item.wardId}` : this.t('unassigned')),
          value: item.count
        }));
      },
      error: () => {
        this.complaintIntelligence = {
          totalActiveComplaints: 0,
          slaBreachedCount: 0,
          overdueOpenCount: 0,
          hotspotWard: null,
          complaintsByWard: []
        };
      }
    });
  }

  private buildComplaintStats(complaints: Complaint[]) {
    return {
      total: complaints.length,
      raised: complaints.filter((complaint) => ['RAISED', 'VERIFIED'].includes(complaint.status)).length,
      progress: complaints.filter((complaint) => ['ASSIGNED', 'IN_PROGRESS', 'ESCALATED', 'SLA_BREACHED'].includes(complaint.status))
        .length,
      resolved: complaints.filter((complaint) => ['RESOLVED', 'CLOSED'].includes(complaint.status)).length
    };
  }

  private buildCertificateStats(certificates: CertificateApplication[]): CertificateDashboardCounts {
    return {
      total: certificates.length,
      pending: certificates.filter((certificate) => ['PENDING', 'MANAGER_REVIEWED'].includes(certificate.status)).length,
      verified: certificates.filter((certificate) => certificate.status === 'VERIFIED').length,
      approved: certificates.filter((certificate) => certificate.status === 'APPROVED').length,
      issued: certificates.filter((certificate) => certificate.status === 'ISSUED').length,
      rejected: certificates.filter((certificate) => certificate.status === 'REJECTED').length
    };
  }

  private buildComplaintIntelligence(complaints: Complaint[]): ComplaintIntelligenceSummary {
    const complaintsByWard = this.buildComplaintWardChart(complaints).map((item) => ({
      wardId: this.extractWardId(item.label),
      wardName: item.label,
      count: item.value
    }));

    return {
      totalActiveComplaints: complaints.filter((complaint) => ['RAISED', 'IN_PROGRESS'].includes(complaint.status)).length,
      slaBreachedCount: complaints.filter((complaint) => complaint.status === 'SLA_BREACHED').length,
      overdueOpenCount: complaints.filter((complaint) => !this.isComplaintClosed(complaint.status)).length,
      hotspotWard: complaintsByWard[0] ?? null,
      complaintsByWard
    };
  }

  private buildComplaintWardChart(complaints: Complaint[]): DashboardChartItem[] {
    const grouped = new Map<string, number>();

    for (const complaint of complaints) {
      const label = complaint.wardName?.trim() || (complaint.wardId ? `Ward ${complaint.wardId}` : this.t('unassigned'));
      grouped.set(label, (grouped.get(label) ?? 0) + 1);
    }

    return Array.from(grouped.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 6);
  }

  private buildComplaintStatusChart(complaints: Complaint[]): DashboardChartItem[] {
    const groups: Array<{ label: string; statuses: string[] }> = [
      { label: 'Raised', statuses: ['RAISED'] },
      { label: 'Verified', statuses: ['VERIFIED'] },
      { label: 'In Progress', statuses: ['ASSIGNED', 'IN_PROGRESS'] },
      { label: 'Resolved', statuses: ['RESOLVED'] },
      { label: 'Rejected', statuses: ['REJECTED'] }
    ];

    return groups
      .map((group) => ({
        label:
          group.label === 'Raised' ? this.t('raised') :
          group.label === 'Verified' ? this.t('verified') :
          group.label === 'In Progress' ? this.t('inProgress') :
          group.label === 'Resolved' ? this.t('resolved') :
          this.t('rejected'),
        value: complaints.filter((complaint) => group.statuses.includes(complaint.status)).length
      }))
      .filter((item) => item.value > 0);
  }

  private extractWardId(label: string) {
    const match = /^Ward\s+(\d+)$/i.exec(label.trim());
    return match ? Number(match[1]) : null;
  }

  selectRow(row: Complaint | CertificateApplication, type: 'complaint' | 'certificate', index?: number) {
    const rawId = row?.id ?? index ?? null;
    if (rawId == null) {
      return;
    }

    this.selectedRowId = `${type}-${rawId}`;
    if (type === 'complaint') {
      this.selectedComplaintId = rawId;
      return;
    }

    this.selectedCertificateId = rawId;
  }

  getRowId(row: Complaint | CertificateApplication, index: number) {
    return row?.id ?? index;
  }

  private mergeCertificates(primary: CertificateApplication[], secondary: CertificateApplication[]) {
    const uniqueCertificates = new Map<number, CertificateApplication>();

    for (const certificate of [...primary, ...secondary]) {
      uniqueCertificates.set(certificate.id, certificate);
    }

    return Array.from(uniqueCertificates.values()).sort((left, right) => {
      const leftTime = new Date(left.appliedDate || 0).getTime();
      const rightTime = new Date(right.appliedDate || 0).getTime();
      return rightTime - leftTime || right.id - left.id;
    });
  }

  private getCertificateProgressSteps(application: CertificateApplication) {
    const isRejected = application.status === 'REJECTED';
    const steps = [
      {
        label: this.t('submitted'),
        date: application.appliedDate,
        state: 'done' as 'done' | 'current' | 'upcoming'
      },
      {
        label: this.t('review'),
        date: application.managerReviewedDate,
        state: this.getCertificateStepState(application.status, 1)
      },
      {
        label: this.t('verified'),
        date: application.verifiedDate,
        state: this.getCertificateStepState(application.status, 2)
      },
      {
        label: isRejected ? this.t('rejected') : this.t('approved'),
        date: application.approvedDate || application.verifiedDate,
        state: isRejected ? 'current' : this.getCertificateStepState(application.status, 3)
      }
    ];

    return steps;
  }

  private getCertificateLatestUpdateTime(application: CertificateApplication) {
    return new Date(
      application.approvedDate ||
      application.verifiedDate ||
      application.managerReviewedDate ||
      application.appliedDate ||
      0
    ).getTime();
  }

  private getCertificateStepState(status: CertificateStatus, stepIndex: number) {
    const progressIndex: Record<CertificateStatus, number> = {
      SUBMITTED: 0,
      IN_REVIEW: 1,
      PENDING: 0,
      MANAGER_REVIEWED: 1,
      VERIFIED: 2,
      APPROVED: 3,
      ISSUED: 4,
      REJECTED: 2
    };

    const currentIndex = progressIndex[status] ?? 0;

    if (stepIndex < currentIndex) {
      return 'done' as const;
    }

    if (stepIndex === currentIndex) {
      return 'current' as const;
    }

    return 'upcoming' as const;
  }

  private isComplaintClosed(status: string) {
    return ['RESOLVED', 'CLOSED', 'REJECTED'].includes(status);
  }

  private loadAnnouncements() {
    this.announcementService.getAnnouncements(this.session.role).subscribe({
      next: (announcements) => {
        this.announcements = announcements.slice(0, 4);
      },
      error: () => {
        this.announcements = [];
      }
    });
  }
}

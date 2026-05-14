package com.epanchayat.backend.serviceImp;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.multipart.MultipartFile;

import com.epanchayat.backend.dto.BirthCertificateRequest;
import com.epanchayat.backend.dto.CertificateApplicationDetailResponse;
import com.epanchayat.backend.dto.CertificateDashboardCountsResponse;
import com.epanchayat.backend.dto.CertificateDownloadPayload;
import com.epanchayat.backend.dto.CertificateDocumentResponse;
import com.epanchayat.backend.dto.CommunityCertificateRequest;
import com.epanchayat.backend.dto.IncomeCertificateRequest;
import com.epanchayat.backend.dto.UserDTO;
import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.entity.CertificateDetails;
import com.epanchayat.backend.entity.CertificateDocument;
import com.epanchayat.backend.enums.CertificateStatus;
import com.epanchayat.backend.enums.DocumentType;
import com.epanchayat.backend.feign.UserFeignClient;
import com.epanchayat.backend.repository.CertificateApplicationRepository;
import com.epanchayat.backend.repository.CertificateDetailsRepository;
import com.epanchayat.backend.repository.CertificateDocumentRepository;
import com.epanchayat.backend.repository.CertificateStatusHistoryRepository;
import com.epanchayat.backend.service.CertificateService;
import com.epanchayat.backend.service.NotificationService;
import com.epanchayat.backend.entity.CertificateStatusHistory;

import jakarta.servlet.http.HttpServletRequest;

@Service
public class CertificateServiceImpl implements CertificateService {

    @Autowired
    private CertificateApplicationRepository repository;

    @Autowired
    private CertificateDetailsRepository detailsRepository;

    @Autowired
    private CertificateDocumentRepository documentRepository;

    @Autowired
    private CertificateStatusHistoryRepository statusHistoryRepository;

    @Autowired
    private UserFeignClient userFeignClient;

    @Autowired
    private NotificationService notificationService;

    @Override
    public CertificateApplication applyBirth(BirthCertificateRequest request,
                                             MultipartFile hospitalReport,
                                             MultipartFile addressProof) {
        CertificateApplication app = createBirthApplication(request);
        @SuppressWarnings("null")
        CertificateApplication savedApp = repository.save(app);
        app = savedApp;

        saveDetailIfPresent(app.getId(), "stateOfOccurrence", request.getStateOfOccurrence());
        saveDetailIfPresent(app.getId(), "primaryLanguage", request.getPrimaryLanguage());
        saveDetailIfPresent(app.getId(), "secondaryLanguage", request.getSecondaryLanguage());
        saveDetailIfPresent(app.getId(), "reportingDate", request.getReportingDate());
        saveDetailIfPresent(app.getId(), "dateOfBirth", request.getDateOfBirth());
        saveDetailIfPresent(app.getId(), "confirmDateOfBirth", request.getConfirmDateOfBirth());
        saveDetailIfPresent(app.getId(), "timeOfBirth", request.getTimeOfBirth());
        saveDetailIfPresent(app.getId(), "gender", request.getGender());
        saveDetailIfPresent(app.getId(), "childIdType", request.getChildIdType());
        saveDetailIfPresent(app.getId(), "childNotNamed", request.getChildNotNamed());
        saveDetailIfPresent(app.getId(), "childFirstName", request.getChildFirstName());
        saveDetailIfPresent(app.getId(), "childMiddleName", request.getChildMiddleName());
        saveDetailIfPresent(app.getId(), "childLastName", request.getChildLastName());
        saveDetailIfPresent(app.getId(), "confirmChildFirstName", request.getConfirmChildFirstName());
        saveDetailIfPresent(app.getId(), "confirmChildMiddleName", request.getConfirmChildMiddleName());
        saveDetailIfPresent(app.getId(), "confirmChildLastName", request.getConfirmChildLastName());
        saveDetailIfPresent(app.getId(), "fatherFirstName", request.getFatherFirstName());
        saveDetailIfPresent(app.getId(), "fatherMiddleName", request.getFatherMiddleName());
        saveDetailIfPresent(app.getId(), "fatherLastName", request.getFatherLastName());
        saveDetailIfPresent(app.getId(), "fatherMobileNumber", request.getFatherMobileNumber());
        saveDetailIfPresent(app.getId(), "fatherEmail", request.getFatherEmail());
        saveDetailIfPresent(app.getId(), "fatherAadhaarNumber", request.getFatherAadhaarNumber());
        saveDetailIfPresent(app.getId(), "motherFirstName", request.getMotherFirstName());
        saveDetailIfPresent(app.getId(), "motherMiddleName", request.getMotherMiddleName());
        saveDetailIfPresent(app.getId(), "motherLastName", request.getMotherLastName());
        saveDetailIfPresent(app.getId(), "motherMobileNumber", request.getMotherMobileNumber());
        saveDetailIfPresent(app.getId(), "motherEmail", request.getMotherEmail());
        saveDetailIfPresent(app.getId(), "motherAadhaarNumber", request.getMotherAadhaarNumber());
        saveDetailIfPresent(app.getId(), "parentsAddressState", request.getParentsAddressState());
        saveDetailIfPresent(app.getId(), "parentsAddressDistrict", request.getParentsAddressDistrict());
        saveDetailIfPresent(app.getId(), "parentsAddressTaluk", request.getParentsAddressTaluk());
        saveDetailIfPresent(app.getId(), "parentsAddressVillage", request.getParentsAddressVillage());
        saveDetailIfPresent(app.getId(), "parentsAddressStreetName", request.getParentsAddressStreetName());
        saveDetailIfPresent(app.getId(), "parentsAddressBuildingNumber", request.getParentsAddressBuildingNumber());
        saveDetailIfPresent(app.getId(), "parentsAddressPinCode", request.getParentsAddressPinCode());
        saveDetailIfPresent(app.getId(), "permanentAddressSameAsBirth", request.getPermanentAddressSameAsBirth());
        saveDetailIfPresent(app.getId(), "permanentAddressState", request.getPermanentAddressState());
        saveDetailIfPresent(app.getId(), "permanentAddressDistrict", request.getPermanentAddressDistrict());
        saveDetailIfPresent(app.getId(), "permanentAddressTaluk", request.getPermanentAddressTaluk());
        saveDetailIfPresent(app.getId(), "permanentAddressVillage", request.getPermanentAddressVillage());
        saveDetailIfPresent(app.getId(), "permanentAddressStreetName", request.getPermanentAddressStreetName());
        saveDetailIfPresent(app.getId(), "permanentAddressBuildingNumber", request.getPermanentAddressBuildingNumber());
        saveDetailIfPresent(app.getId(), "permanentAddressPinCode", request.getPermanentAddressPinCode());
        saveDetailIfPresent(app.getId(), "placeOfBirth", request.getPlaceOfBirth());
        saveDetailIfPresent(app.getId(), "birthPlaceSameAsParentsAddress", request.getBirthPlaceSameAsParentsAddress());
        saveDetailIfPresent(app.getId(), "birthPlaceState", request.getBirthPlaceState());
        saveDetailIfPresent(app.getId(), "birthPlaceDistrict", request.getBirthPlaceDistrict());
        saveDetailIfPresent(app.getId(), "birthPlaceTaluk", request.getBirthPlaceTaluk());
        saveDetailIfPresent(app.getId(), "birthPlaceVillage", request.getBirthPlaceVillage());
        saveDetailIfPresent(app.getId(), "registrationUnit", request.getRegistrationUnit());
        saveDetailIfPresent(app.getId(), "hospitalName", request.getHospitalName());
        saveDetailIfPresent(app.getId(), "motherResidenceSameAsParentsAddress", request.getMotherResidenceSameAsParentsAddress());
        saveDetailIfPresent(app.getId(), "motherResidenceState", request.getMotherResidenceState());
        saveDetailIfPresent(app.getId(), "motherResidenceDistrict", request.getMotherResidenceDistrict());
        saveDetailIfPresent(app.getId(), "motherResidenceTaluk", request.getMotherResidenceTaluk());
        saveDetailIfPresent(app.getId(), "motherResidenceVillage", request.getMotherResidenceVillage());
        saveDetailIfPresent(app.getId(), "fatherReligion", request.getFatherReligion());
        saveDetailIfPresent(app.getId(), "fatherEducation", request.getFatherEducation());
        saveDetailIfPresent(app.getId(), "fatherOccupation", request.getFatherOccupation());
        saveDetailIfPresent(app.getId(), "motherReligion", request.getMotherReligion());
        saveDetailIfPresent(app.getId(), "motherEducation", request.getMotherEducation());
        saveDetailIfPresent(app.getId(), "motherOccupation", request.getMotherOccupation());
        saveDetailIfPresent(app.getId(), "motherAgeAtMarriage", request.getMotherAgeAtMarriage());
        saveDetailIfPresent(app.getId(), "motherAgeAtBirth", request.getMotherAgeAtBirth());
        saveDetailIfPresent(app.getId(), "childrenBornAlive", request.getChildrenBornAlive());
        saveDetailIfPresent(app.getId(), "deliveryAttentionType", request.getDeliveryAttentionType());
        saveDetailIfPresent(app.getId(), "deliveryMethod", request.getDeliveryMethod());
        saveDetailIfPresent(app.getId(), "birthWeight", request.getBirthWeight());
        saveDetailIfPresent(app.getId(), "pregnancyDurationWeeks", request.getPregnancyDurationWeeks());
        saveDetailIfPresent(app.getId(), "certificateLanguage", request.getCertificateLanguage());
        saveDetailIfPresent(app.getId(), "declarationAccepted", request.getDeclarationAccepted());

        saveDocument(app.getId(), DocumentType.HOSPITAL_REPORT, saveFile(hospitalReport));
        saveDocument(app.getId(), DocumentType.ADDRESS_PROOF, saveFile(addressProof));

        logStatusChange(app.getId(), CertificateStatus.SUBMITTED, CertificateStatus.SUBMITTED, app.getUserId(), "Application submitted");
        notificationService.notifyCertificateSubmitted(app);

        return app;
    }

    @Override
    public CertificateApplication applyIncome(IncomeCertificateRequest request,
                                              MultipartFile incomeProof,
                                              MultipartFile photo) {
        CertificateApplication app = createIncomeApplication(request);
        @SuppressWarnings("null")
        CertificateApplication savedApp = repository.save(app);
        app = savedApp;

        saveDetailIfPresent(app.getId(), "appellation", request.getAppellation());
        saveDetailIfPresent(app.getId(), "gender", request.getGender());
        saveDetailIfPresent(app.getId(), "relationship", request.getRelationship());
        saveDetailIfPresent(app.getId(), "fatherOrGuardianName", request.getFatherOrGuardianName());
        saveDetailIfPresent(app.getId(), "motherName", request.getMotherName());
        saveDetailIfPresent(app.getId(), "religion", request.getReligion());
        saveDetailIfPresent(app.getId(), "community", request.getCommunity());
        saveDetailIfPresent(app.getId(), "occupation", request.getOccupation());
        saveDetailIfPresent(app.getId(), "dateOfBirth", request.getDateOfBirth());
        saveDetailIfPresent(app.getId(), "maritalStatus", request.getMaritalStatus());
        saveDetailIfPresent(app.getId(), "currentState", request.getCurrentState());
        saveDetailIfPresent(app.getId(), "currentDistrict", request.getCurrentDistrict());
        saveDetailIfPresent(app.getId(), "currentTaluk", request.getCurrentTaluk());
        saveDetailIfPresent(app.getId(), "currentRevenueVillage", request.getCurrentRevenueVillage());
        saveDetailIfPresent(app.getId(), "currentStreetName", request.getCurrentStreetName());
        saveDetailIfPresent(app.getId(), "currentBuildingNumber", request.getCurrentBuildingNumber());
        saveDetailIfPresent(app.getId(), "currentPinCode", request.getCurrentPinCode());
        saveDetailIfPresent(app.getId(), "permanentAddressSameAsCurrent", request.getPermanentAddressSameAsCurrent());
        saveDetailIfPresent(app.getId(), "permanentState", request.getPermanentState());
        saveDetailIfPresent(app.getId(), "permanentDistrict", request.getPermanentDistrict());
        saveDetailIfPresent(app.getId(), "permanentTaluk", request.getPermanentTaluk());
        saveDetailIfPresent(app.getId(), "permanentRevenueVillage", request.getPermanentRevenueVillage());
        saveDetailIfPresent(app.getId(), "permanentStreetName", request.getPermanentStreetName());
        saveDetailIfPresent(app.getId(), "permanentBuildingNumber", request.getPermanentBuildingNumber());
        saveDetailIfPresent(app.getId(), "permanentPinCode", request.getPermanentPinCode());
        saveDetailIfPresent(app.getId(), "phoneNumber", request.getPhoneNumber());
        saveDetailIfPresent(app.getId(), "mobileNumber", request.getMobileNumber());
        saveDetailIfPresent(app.getId(), "email", request.getEmail());
        saveDetailIfPresent(app.getId(), "totalFamilyMembers", request.getTotalFamilyMembers());
        saveDetailIfPresent(app.getId(), "familyMembersJson", request.getFamilyMembersJson());
        saveDetailIfPresent(app.getId(), "sourceOfIncome", request.getSourceOfIncome());
        saveDetailIfPresent(app.getId(), "otherIncomeSource", request.getOtherIncomeSource());
        saveDetailIfPresent(app.getId(), "monthlyIncome", request.getMonthlyIncome());
        saveDetailIfPresent(app.getId(), "annualIncome", request.getAnnualIncome());
        saveDetailIfPresent(app.getId(), "grandTotal", request.getGrandTotal());
        saveDocument(app.getId(), DocumentType.INCOME_PROOF, saveFile(incomeProof));
        saveDocument(app.getId(), DocumentType.PHOTO, saveFile(photo));

        logStatusChange(app.getId(), CertificateStatus.SUBMITTED, CertificateStatus.SUBMITTED, app.getUserId(), "Application submitted");
        notificationService.notifyCertificateSubmitted(app);

        return app;
    }

    @Override
    public CertificateApplication applyCommunity(CommunityCertificateRequest request,
                                                 MultipartFile photo,
                                                 MultipartFile addressProof,
                                                 MultipartFile communityProof,
                                                 MultipartFile selfDeclaration) {
        CertificateApplication app = createCommunityApplication(request);
        @SuppressWarnings("null")
        CertificateApplication savedApp = repository.save(app);
        app = savedApp;

        saveDetailIfPresent(app.getId(), "appellation", request.getAppellation());
        saveDetailIfPresent(app.getId(), "relationship", request.getRelationship());
        saveDetailIfPresent(app.getId(), "fatherOrGuardianName", request.getFatherOrGuardianName());
        saveDetailIfPresent(app.getId(), "motherName", request.getMotherName());
        saveDetailIfPresent(app.getId(), "dateOfBirth", request.getDateOfBirth());
        saveDetailIfPresent(app.getId(), "maritalStatus", request.getMaritalStatus());
        saveDetailIfPresent(app.getId(), "occupation", request.getOccupation());
        saveDetailIfPresent(app.getId(), "currentState", request.getCurrentState());
        saveDetailIfPresent(app.getId(), "currentDistrict", request.getCurrentDistrict());
        saveDetailIfPresent(app.getId(), "currentTaluk", request.getCurrentTaluk());
        saveDetailIfPresent(app.getId(), "currentRevenueVillage", request.getCurrentRevenueVillage());
        saveDetailIfPresent(app.getId(), "currentStreetName", request.getCurrentStreetName());
        saveDetailIfPresent(app.getId(), "currentBuildingNumber", request.getCurrentBuildingNumber());
        saveDetailIfPresent(app.getId(), "currentPinCode", request.getCurrentPinCode());
        saveDetailIfPresent(app.getId(), "permanentAddressSameAsCurrent", request.getPermanentAddressSameAsCurrent());
        saveDetailIfPresent(app.getId(), "permanentState", request.getPermanentState());
        saveDetailIfPresent(app.getId(), "permanentDistrict", request.getPermanentDistrict());
        saveDetailIfPresent(app.getId(), "permanentTaluk", request.getPermanentTaluk());
        saveDetailIfPresent(app.getId(), "permanentRevenueVillage", request.getPermanentRevenueVillage());
        saveDetailIfPresent(app.getId(), "permanentStreetName", request.getPermanentStreetName());
        saveDetailIfPresent(app.getId(), "permanentBuildingNumber", request.getPermanentBuildingNumber());
        saveDetailIfPresent(app.getId(), "permanentPinCode", request.getPermanentPinCode());
        saveDetailIfPresent(app.getId(), "phoneNumber", request.getPhoneNumber());
        saveDetailIfPresent(app.getId(), "mobileNumber", request.getMobileNumber());
        saveDetailIfPresent(app.getId(), "email", request.getEmail());
        saveDetailIfPresent(app.getId(), "fatherCommunity", request.getFatherCommunity());
        saveDetailIfPresent(app.getId(), "fatherCaste", request.getFatherCaste());
        saveDetailIfPresent(app.getId(), "motherCommunity", request.getMotherCommunity());
        saveDetailIfPresent(app.getId(), "motherCaste", request.getMotherCaste());
        saveDetailIfPresent(app.getId(), "requestedCommunity", request.getRequestedCommunity());
        saveDetailIfPresent(app.getId(), "requestedCaste", request.getRequestedCaste());
        saveDocument(app.getId(), DocumentType.PHOTO, saveFile(photo));
        saveDocument(app.getId(), DocumentType.ADDRESS_PROOF, saveFile(addressProof));
        saveDocument(app.getId(), DocumentType.COMMUNITY_PROOF, saveFile(communityProof));
        saveDocument(app.getId(), DocumentType.SELF_DECLARATION, saveFile(selfDeclaration));

        logStatusChange(app.getId(), CertificateStatus.SUBMITTED, CertificateStatus.SUBMITTED, app.getUserId(), "Application submitted");
        notificationService.notifyCertificateSubmitted(app);

        return app;
    }

    @Override
    public CertificateApplication getById(Long id) {
        return repository.findById(id == null ? 0L : id)
                .orElseThrow(() -> new RuntimeException("Certificate not found"));
    }

    @Override
    public List<CertificateApplication> getByUser(Long userId) {
        return repository.findByUserId(userId);
    }

    @Override
    public List<CertificateApplication> searchApplications(CertificateStatus status,
                                                           String certificateType,
                                                           Long userId,
                                                           Long officerId) {
        String normalizedCertificateType = normalizeText(certificateType);

        if (status != null && userId != null) {
            return repository.findByStatusAndUserId(status, userId);
        }
        if (status != null && officerId != null) {
            return repository.findByStatusAndAssignedOfficerId(status, officerId);
        }
        if (status != null && normalizedCertificateType != null) {
            return repository.findByStatusAndCertificateType(status,
                    normalizedCertificateType.toUpperCase(Locale.ROOT));
        }
        if (userId != null) {
            return repository.findByUserId(userId);
        }
        if (officerId != null) {
            return repository.findByAssignedOfficerId(officerId);
        }
        if (status != null) {
            return repository.findByStatus(status);
        }
        if (normalizedCertificateType != null) {
            return repository.findByCertificateType(normalizedCertificateType.toUpperCase(Locale.ROOT));
        }
        return repository.findAll();
    }

    @Override
    public List<CertificateApplication> getAssignedToOfficer(Long officerId) {
        return repository.findByAssignedOfficerId(officerId);
    }

    @Override
    public List<CertificateApplication> getAssignedToOfficerByStatus(Long officerId, CertificateStatus status) {
        return repository.findByAssignedOfficerIdAndStatus(officerId, status);
    }

    @Override
    public List<CertificateApplication> getForManagerReview(String certificateType) {
        String normalizedCertificateType = normalizeText(certificateType);
        if (normalizedCertificateType != null) {
            return repository.findByStatusAndCertificateType(
                    CertificateStatus.SUBMITTED,
                    normalizedCertificateType.toUpperCase(Locale.ROOT));
        }
        return repository.findByStatus(CertificateStatus.SUBMITTED);
    }

    @Override
    public List<CertificateApplication> getAssignedToVerifier(Long verifierId) {
        return repository.findByAssignedOfficerId(verifierId)
                .stream()
                .filter(application -> application.getStatus() == CertificateStatus.IN_REVIEW
                        || application.getStatus() == CertificateStatus.MANAGER_REVIEWED
                        || application.getStatus() == CertificateStatus.VERIFIED)
                .toList();
    }

    @Override
    public List<CertificateApplication> getAssignedToVerifierByStatus(Long verifierId, CertificateStatus status) {
        return repository.findByAssignedOfficerIdAndStatus(verifierId, status);
    }

    @Override
    public List<CertificateApplication> getForAdminReview(CertificateStatus status, String certificateType) {
        String normalizedCertificateType = normalizeText(certificateType);

        if (status != null && normalizedCertificateType != null) {
            return repository.findByStatusAndCertificateType(status,
                    normalizedCertificateType.toUpperCase(Locale.ROOT));
        }
        if (status != null) {
            return repository.findByStatus(status);
        }
        if (normalizedCertificateType != null) {
            return repository.findByCertificateType(normalizedCertificateType.toUpperCase(Locale.ROOT));
        }
        return repository.findAll();
    }

    @Override
    public List<CertificateDetails> getApplicationDetails(Long id) {
        getById(id);
        return detailsRepository.findByApplicationId(id);
    }

    @Override
    public List<CertificateDocument> getApplicationDocuments(Long id) {
        getById(id);
        return documentRepository.findByApplicationId(id);
    }

    @Override
    public CertificateApplicationDetailResponse getApplicationFullDetails(Long id) {
        CertificateApplicationDetailResponse response = new CertificateApplicationDetailResponse();
        response.setApplication(getById(id));
        response.setDetails(detailsRepository.findByApplicationId(id));
        response.setDocuments(getDocumentResponses(id));
        response.setStatusHistory(statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(id));
        return response;
    }

    @Override
    public CertificateDashboardCountsResponse getDashboardCounts(Long userId, Long officerId) {
        CertificateDashboardCountsResponse response = new CertificateDashboardCountsResponse();

        if (officerId != null) {
            response.setTotal(repository.countByAssignedOfficerId(officerId));
            response.setPending(repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.SUBMITTED)
                    + repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.IN_REVIEW)
                    + repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.PENDING)
                    + repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.MANAGER_REVIEWED));
            response.setVerified(repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.VERIFIED));
            response.setApproved(repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.APPROVED));
            response.setIssued(repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.ISSUED));
            response.setRejected(repository.countByAssignedOfficerIdAndStatus(officerId, CertificateStatus.REJECTED));
            return response;
        }

        if (userId != null) {
            response.setTotal(repository.countByUserId(userId));
            response.setPending(repository.countByUserIdAndStatus(userId, CertificateStatus.SUBMITTED)
                    + repository.countByUserIdAndStatus(userId, CertificateStatus.IN_REVIEW)
                    + repository.countByUserIdAndStatus(userId, CertificateStatus.PENDING)
                    + repository.countByUserIdAndStatus(userId, CertificateStatus.MANAGER_REVIEWED));
            response.setVerified(repository.countByUserIdAndStatus(userId, CertificateStatus.VERIFIED));
            response.setApproved(repository.countByUserIdAndStatus(userId, CertificateStatus.APPROVED));
            response.setIssued(repository.countByUserIdAndStatus(userId, CertificateStatus.ISSUED));
            response.setRejected(repository.countByUserIdAndStatus(userId, CertificateStatus.REJECTED));
            return response;
        }

        response.setTotal(repository.count());
        response.setPending(repository.countByStatus(CertificateStatus.SUBMITTED)
                + repository.countByStatus(CertificateStatus.IN_REVIEW)
                + repository.countByStatus(CertificateStatus.PENDING)
                + repository.countByStatus(CertificateStatus.MANAGER_REVIEWED));
        response.setVerified(repository.countByStatus(CertificateStatus.VERIFIED));
        response.setApproved(repository.countByStatus(CertificateStatus.APPROVED));
        response.setIssued(repository.countByStatus(CertificateStatus.ISSUED));
        response.setRejected(repository.countByStatus(CertificateStatus.REJECTED));
        return response;
    }

    @Override
    public void managerReview(Long id, Long managerId, Long verifierId, String remarks) {
        CertificateApplication app = getById(id);
        if (app.getStatus() != CertificateStatus.SUBMITTED && app.getStatus() != CertificateStatus.PENDING) {
            throw new IllegalStateException("Only submitted applications can move to in-review");
        }

        if (verifierId != null) {
            UserDTO verifier = findUserById(verifierId);
            validateVerifier(verifier);
            app.setAssignedOfficerId(verifierId);
        }

        CertificateStatus oldStatus = app.getStatus();
        app.setStatus(CertificateStatus.IN_REVIEW);
        app.setManagerReviewedBy(managerId);
        app.setManagerReviewedDate(LocalDate.now());
        app.setManagerReviewRemarks(normalizeText(remarks));
        app.setVerificationRemarks(null);
        app.setRejectionReason(null);

        repository.save(app);
        logStatusChange(app.getId(), oldStatus, app.getStatus(), managerId, remarks);
        notificationService.notifyCertificateStatusChanged(app);
    }

    @Override
    public void verify(Long id, Long officerId, String remarks) {
        CertificateApplication app = getById(id);
        if (app.getStatus() != CertificateStatus.IN_REVIEW
                && app.getStatus() != CertificateStatus.MANAGER_REVIEWED) {
            throw new IllegalStateException("Only in-review applications can be verified");
        }

        CertificateStatus oldStatus = app.getStatus();
        app.setStatus(CertificateStatus.VERIFIED);
        app.setAssignedOfficerId(officerId);
        app.setVerifiedDate(LocalDate.now());
        app.setVerificationRemarks(normalizeText(remarks));
        app.setRejectionReason(null);

        repository.save(app);
        logStatusChange(app.getId(), oldStatus, app.getStatus(), officerId, remarks);
        notificationService.notifyCertificateStatusChanged(app);
    }

    @Override
    public void approve(Long id, Long adminId) {
        CertificateApplication app = getById(id);
        ensureStatus(app, CertificateStatus.VERIFIED, "Only verified applications can be approved");

        CertificateStatus oldStatus = app.getStatus();
        app.setStatus(CertificateStatus.APPROVED);
        app.setApprovedBy(adminId);
        app.setApprovedDate(LocalDate.now());
        app.setRejectionReason(null);
        String certificateNumber = app.getCertificateNumber();
        if (normalizeText(certificateNumber) == null) {
            certificateNumber = buildCertificateNumber(app);
            app.setCertificateNumber(certificateNumber);
        }
        app.setCertificateUrl(null);

        repository.save(app);
        logStatusChange(app.getId(), oldStatus, app.getStatus(), adminId, "Application approved");
        notificationService.notifyCertificateStatusChanged(app);
    }

    @Override
    public void issue(Long id, Long adminId, MultipartFile signedCertificate) {
        CertificateApplication app = getById(id);
        ensureStatus(app, CertificateStatus.APPROVED, "Only approved applications can be issued");

        String certificateNumber = app.getCertificateNumber();
        if (normalizeText(certificateNumber) == null) {
            certificateNumber = buildCertificateNumber(app);
            app.setCertificateNumber(certificateNumber);
        }

        String storedCertificateUrl;
        if (signedCertificate != null && !signedCertificate.isEmpty()) {
            requirePdfFile(signedCertificate);
            storedCertificateUrl = saveIssuedCertificateFile(signedCertificate, certificateNumber);
        } else {
            byte[] generatedPdf = generateIssuedCertificatePdf(app);
            storedCertificateUrl = saveIssuedCertificateBytes(generatedPdf, certificateNumber);
        }

        CertificateStatus oldStatus = app.getStatus();
        app.setApprovedBy(adminId);
        if (app.getApprovedDate() == null) {
            app.setApprovedDate(LocalDate.now());
        }
        app.setStatus(CertificateStatus.ISSUED);
        app.setCertificateUrl(storedCertificateUrl);

        repository.save(app);
        logStatusChange(app.getId(), oldStatus, app.getStatus(), adminId, "Certificate issued");
        notificationService.notifyCertificateStatusChanged(app);
    }

    @Override
    public void reject(Long id, Long adminId, String reason) {
        CertificateApplication app = getById(id);
        if (app.getStatus() == CertificateStatus.ISSUED) {
            throw new IllegalStateException("Issued applications cannot be rejected");
        }

        CertificateStatus oldStatus = app.getStatus();
        app.setStatus(CertificateStatus.REJECTED);
        app.setApprovedBy(adminId);
        app.setRejectionReason(requireReason(reason));

        repository.save(app);
        logStatusChange(app.getId(), oldStatus, app.getStatus(), adminId, reason);
        notificationService.notifyCertificateStatusChanged(app);
    }

    @Override
    public CertificateApplication resubmit(Long id,
                                           Long userId,
                                           String applicantName,
                                           String aadhaarNumber,
                                           MultipartFile hospitalReport,
                                           MultipartFile addressProof,
                                           MultipartFile incomeProof,
                                           MultipartFile photo,
                                           MultipartFile communityProof,
                                           MultipartFile ageProof,
                                           MultipartFile selfDeclaration) {
        CertificateApplication app = getById(id);
        ensureStatus(app, CertificateStatus.REJECTED, "Only rejected applications can be resubmitted");

        if (userId != null && !app.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Application does not belong to the provided user");
        }

        String normalizedApplicantName = normalizeText(applicantName);
        if (normalizedApplicantName != null) {
            app.setApplicantName(normalizedApplicantName);
        }
        String normalizedAadhaarNumber = normalizeText(aadhaarNumber);
        if (normalizedAadhaarNumber != null) {
            app.setAadhaarNumber(normalizedAadhaarNumber);
        }

        replaceDocumentIfPresent(app.getId(), DocumentType.HOSPITAL_REPORT, hospitalReport);
        replaceDocumentIfPresent(app.getId(), DocumentType.ADDRESS_PROOF, addressProof);
        replaceDocumentIfPresent(app.getId(), DocumentType.INCOME_PROOF, incomeProof);
        replaceDocumentIfPresent(app.getId(), DocumentType.PHOTO, photo);
        replaceDocumentIfPresent(app.getId(), DocumentType.COMMUNITY_PROOF, communityProof);
        replaceDocumentIfPresent(app.getId(), DocumentType.AGE_PROOF, ageProof);
        replaceDocumentIfPresent(app.getId(), DocumentType.SELF_DECLARATION, selfDeclaration);

        CertificateStatus oldStatus = app.getStatus();
        app.setStatus(CertificateStatus.SUBMITTED);
        app.setManagerReviewedDate(null);
        app.setManagerReviewedBy(null);
        app.setManagerReviewRemarks(null);
        app.setVerifiedDate(null);
        app.setApprovedDate(null);
        app.setApprovedBy(null);
        app.setVerificationRemarks(null);
        app.setRejectionReason(null);
        app.setCertificateNumber(null);
        app.setCertificateUrl(null);

        CertificateApplication updated = repository.save(app);
        logStatusChange(updated.getId(), oldStatus, updated.getStatus(), updated.getUserId(), "Application resubmitted");
        notificationService.notifyCertificateStatusChanged(updated);
        return updated;
    }

    private CertificateApplication createBaseApplication(UserDTO user,
                                                         String applicantName,
                                                         String aadhaarNumber,
                                                         String certificateType) {
        String authorizationHeader = requireAuthorizationHeader();
        CertificateApplication app = new CertificateApplication();
        app.setUserId(user.getId());
        app.setApplicantName(applicantName);
        app.setAadhaarNumber(aadhaarNumber);
        app.setCertificateType(certificateType);
        app.setWardId(user.getWardId());
        app.setVillageId(user.getVillageId());
        app.setPanchayatId(user.getPanchayatId());
        app.setDistrictId(user.getDistrictId());
        app.setStateId(user.getStateId());

        UserDTO officers = userFeignClient.getOfficerByWardId(user.getWardId(), authorizationHeader);
        if (officers != null) {
            app.setAssignedOfficerId(officers.getId());
        }

        app.setStatus(CertificateStatus.SUBMITTED);
        app.setAppliedDate(LocalDate.now());
        return app;
    }

    private CertificateApplication createIncomeApplication(IncomeCertificateRequest request) {
        try {
            String authorizationHeader = requireAuthorizationHeader();
            UserDTO user = userFeignClient.getUserById(request.getUserId(), authorizationHeader);
            return createBaseApplication(user, request.getApplicantName(), request.getAadhaarNumber(), "INCOME");
        } catch (Exception exception) {
            System.out.println("INCOME apply fallback without user lookup: " + exception.getMessage());
            CertificateApplication app = new CertificateApplication();
            app.setUserId(request.getUserId());
            app.setApplicantName(request.getApplicantName());
            app.setAadhaarNumber(request.getAadhaarNumber());
            app.setCertificateType("INCOME");
            app.setStatus(CertificateStatus.SUBMITTED);
            app.setAppliedDate(LocalDate.now());
            return app;
        }
    }

    private CertificateApplication createBirthApplication(BirthCertificateRequest request) {
        try {
            String authorizationHeader = requireAuthorizationHeader();
            UserDTO user = userFeignClient.getUserById(request.getUserId(), authorizationHeader);
            return createBaseApplication(user, request.getApplicantName(), request.getAadhaarNumber(), "BIRTH");
        } catch (Exception exception) {
            System.out.println("BIRTH apply fallback without user lookup: " + exception.getMessage());
            CertificateApplication app = new CertificateApplication();
            app.setUserId(request.getUserId());
            app.setApplicantName(request.getApplicantName());
            app.setAadhaarNumber(request.getAadhaarNumber());
            app.setCertificateType("BIRTH");
            app.setStatus(CertificateStatus.SUBMITTED);
            app.setAppliedDate(LocalDate.now());
            return app;
        }
    }

    private CertificateApplication createCommunityApplication(CommunityCertificateRequest request) {
        try {
            String authorizationHeader = requireAuthorizationHeader();
            UserDTO user = userFeignClient.getUserById(request.getUserId(), authorizationHeader);
            return createBaseApplication(user, request.getApplicantName(), request.getAadhaarNumber(), "COMMUNITY");
        } catch (Exception exception) {
            System.out.println("COMMUNITY apply fallback without user lookup: " + exception.getMessage());
            CertificateApplication app = new CertificateApplication();
            app.setUserId(request.getUserId());
            app.setApplicantName(request.getApplicantName());
            app.setAadhaarNumber(request.getAadhaarNumber());
            app.setCertificateType("COMMUNITY");
            app.setStatus(CertificateStatus.SUBMITTED);
            app.setAppliedDate(LocalDate.now());
            return app;
        }
    }

    private void validateVerifier(UserDTO verifier) {
        if (verifier == null || verifier.getId() == null) {
            throw new IllegalArgumentException("Verifier account not found");
        }

        String verifierRole = normalizeText(verifier.getRole());
        if (!"VERIFIER".equalsIgnoreCase(verifierRole)
                && !"OFFICER".equalsIgnoreCase(verifierRole)
                && !"STAFF".equalsIgnoreCase(verifierRole)) {
            throw new IllegalArgumentException("Selected assignee is not a verifier account");
        }
    }

    private UserDTO findUserById(Long userId) {
        String authorizationHeader = requireAuthorizationHeader();

        try {
            return userFeignClient.getUserById(userId, authorizationHeader);
        } catch (Exception ignored) {
            return userFeignClient.getAllUsers(authorizationHeader)
                    .stream()
                    .filter(user -> user != null && userId != null && userId.equals(user.getId()))
                    .findFirst()
                    .orElse(null);
        }
    }

    private void saveDetail(Long appId, String key, String value) {
        CertificateDetails detail = new CertificateDetails();
        detail.setApplicationId(appId);
        detail.setFieldKey(key);
        detail.setFieldValue(value);
        detailsRepository.save(detail);
    }

    private void saveDetailIfPresent(Long appId, String key, Object value) {
        if (value == null) {
            return;
        }

        String normalizedValue = normalizeText(String.valueOf(value));
        if (normalizedValue == null) {
            return;
        }

        saveDetail(appId, key, normalizedValue);
    }

    private void saveDocument(Long appId, DocumentType type, String url) {
        CertificateDocument doc = new CertificateDocument();
        doc.setApplicationId(appId);
        doc.setDocumentType(type);
        doc.setFileUrl(url);
        documentRepository.save(doc);
    }

    private String saveFile(MultipartFile file) {
        try {
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path path = Paths.get("uploads", fileName);
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());
            return path.toString();
        } catch (Exception e) {
            throw new RuntimeException("File upload failed: " + e.getMessage());
        }
    }

    @Override
    public CertificateDownloadPayload downloadIssuedCertificate(Long id) {
        CertificateApplication application = getById(id);
        if (application.getStatus() != CertificateStatus.ISSUED) {
            throw new IllegalStateException("Certificate is not issued yet");
        }

        String certificateUrl = normalizeText(application.getCertificateUrl());
        if (certificateUrl == null) {
            throw new IllegalStateException("Issued certificate file is not available");
        }

        try {
            Path path = resolveCertificatePath(certificateUrl);
            if (!Files.exists(path)) {
                throw new IllegalStateException("Issued certificate file is missing");
            }

            CertificateDownloadPayload payload = new CertificateDownloadPayload();
            payload.setContent(Files.readAllBytes(path));
            payload.setFileName(getIssuedCertificateFileName(application));
            return payload;
        } catch (IllegalStateException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new RuntimeException("Unable to download issued certificate: " + exception.getMessage());
        }
    }

    private String saveIssuedCertificateFile(MultipartFile file, String certificateNumber) {
        try {
            String safeCertificateNumber = normalizeText(certificateNumber) == null
                    ? "certificate"
                    : certificateNumber.replaceAll("[^A-Za-z0-9_-]", "_");
            Path path = Paths.get("uploads", "issued-certificates", safeCertificateNumber + ".pdf");
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());
            return "/uploads/issued-certificates/" + path.getFileName();
        } catch (Exception e) {
            throw new RuntimeException("Issued certificate upload failed: " + e.getMessage());
        }
    }

    private String saveIssuedCertificateBytes(byte[] content, String certificateNumber) {
        try {
            String safeCertificateNumber = normalizeText(certificateNumber) == null
                    ? "certificate"
                    : certificateNumber.replaceAll("[^A-Za-z0-9_-]", "_");
            Path path = Paths.get("uploads", "issued-certificates", safeCertificateNumber + ".pdf");
            Files.createDirectories(path.getParent());
            Files.write(path, content);
            return "/uploads/issued-certificates/" + path.getFileName();
        } catch (Exception e) {
            throw new RuntimeException("Issued certificate generation failed: " + e.getMessage());
        }
    }

    private byte[] generateIssuedCertificatePdf(CertificateApplication application) {
        String certificateNumber = normalizeText(application.getCertificateNumber());
        String applicantName = normalizeText(application.getApplicantName());
        String certificateType = normalizeText(application.getCertificateType());

        String text = "Certificate Number: " + (certificateNumber == null ? "N/A" : certificateNumber)
                + "\\nApplicant: " + (applicantName == null ? "N/A" : applicantName)
                + "\\nType: " + (certificateType == null ? "N/A" : certificateType)
                + "\\nIssued On: " + LocalDate.now();
        return buildSimplePdf(text);
    }

    private byte[] buildSimplePdf(String content) {
        String escaped = content
                .replace("\\", "\\\\")
                .replace("(", "\\(")
                .replace(")", "\\)")
                .replace("\n", "\\n");

        String streamObjectBody = "BT /F1 12 Tf 72 740 Td (" + escaped + ") Tj ET";
        byte[] streamBytes = streamObjectBody.getBytes(StandardCharsets.UTF_8);
        String object5 = "5 0 obj << /Length " + streamBytes.length + " >> stream\n"
                + streamObjectBody
                + "\nendstream endobj\n";

        String[] objects = new String[]{
                "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
                "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
                "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n",
                "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
                object5
        };

        StringBuilder pdfBuilder = new StringBuilder("%PDF-1.4\n");
        int[] offsets = new int[objects.length + 1];
        for (int i = 0; i < objects.length; i++) {
            offsets[i + 1] = pdfBuilder.toString().getBytes(StandardCharsets.UTF_8).length;
            pdfBuilder.append(objects[i]);
        }

        int xrefStart = pdfBuilder.toString().getBytes(StandardCharsets.UTF_8).length;
        pdfBuilder.append("xref\n0 ").append(objects.length + 1).append('\n');
        pdfBuilder.append("0000000000 65535 f \n");
        for (int i = 1; i < offsets.length; i++) {
            pdfBuilder.append(String.format(Locale.ROOT, "%010d 00000 n %n", offsets[i]));
        }

        pdfBuilder.append("trailer << /Size ").append(objects.length + 1).append(" /Root 1 0 R >>\n");
        pdfBuilder.append("startxref\n").append(xrefStart).append("\n%%EOF");
        return pdfBuilder.toString().getBytes(StandardCharsets.UTF_8);
    }

    private Path resolveCertificatePath(String certificateUrl) {
        String normalized = certificateUrl.replace("\\", "/");
        if (normalized.startsWith("/uploads/")) {
            return Paths.get(normalized.substring(1));
        }
        if (normalized.startsWith("uploads/")) {
            return Paths.get(normalized);
        }
        return Paths.get(normalized);
    }

    private String getIssuedCertificateFileName(CertificateApplication application) {
        String certificateNumber = normalizeText(application.getCertificateNumber());
        if (certificateNumber == null) {
            return "certificate-" + application.getId() + ".pdf";
        }
        return certificateNumber.replaceAll("[^A-Za-z0-9_-]", "_") + ".pdf";
    }

    private void requirePdfFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Signed certificate PDF is required");
        }

        String originalName = normalizeText(file.getOriginalFilename());
        if (originalName == null || !originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IllegalArgumentException("Signed certificate must be a PDF file");
        }
    }

    private String buildCertificateNumber(CertificateApplication app) {
        String certificateType = normalizeText(app.getCertificateType());
        String prefix = certificateType == null ? "CERT" : certificateType.toUpperCase(Locale.ROOT);
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        return prefix + "-" + datePart + "-" + app.getId();
    }

    private void replaceDocumentIfPresent(Long applicationId, DocumentType type, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return;
        }

        String savedPath = saveFile(file);
        List<CertificateDocument> existingDocuments =
                documentRepository.findByApplicationIdAndDocumentType(applicationId, type);

        if (existingDocuments.isEmpty()) {
            saveDocument(applicationId, type, savedPath);
            return;
        }

        for (CertificateDocument existingDocument : existingDocuments) {
            existingDocument.setFileUrl(savedPath);
            documentRepository.save(existingDocument);
        }
    }

    private List<CertificateDocumentResponse> getDocumentResponses(Long id) {
        return documentRepository.findByApplicationId(id)
                .stream()
                .map(this::toDocumentResponse)
                .toList();
    }

    private CertificateDocumentResponse toDocumentResponse(CertificateDocument document) {
        CertificateDocumentResponse response = new CertificateDocumentResponse();
        response.setDocumentType(document.getDocumentType());
        response.setFileUrl(document.getFileUrl());
        response.setDownloadUrl(toDownloadUrl(document.getFileUrl()));
        return response;
    }

    private String toDownloadUrl(String storedPath) {
        String normalized = normalizeText(storedPath);
        if (normalized == null) {
            return null;
        }

        normalized = normalized.replace("\\", "/");
        if (normalized.startsWith("/uploads/")) {
            return normalized;
        }
        if (normalized.startsWith("uploads/")) {
            return "/" + normalized;
        }
        return normalized;
    }

    private void logStatusChange(Long applicationId,
                                 CertificateStatus oldStatus,
                                 CertificateStatus newStatus,
                                 Long changedBy,
                                 String remarks) {
        CertificateStatusHistory history = new CertificateStatusHistory();
        history.setApplicationId(applicationId);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedAt(LocalDateTime.now());
        history.setChangedBy(changedBy);
        history.setRemarks(normalizeText(remarks));
        statusHistoryRepository.save(history);
    }

    private void ensureStatus(CertificateApplication app, CertificateStatus expectedStatus, String message) {
        if (app.getStatus() != expectedStatus) {
            throw new IllegalStateException(message);
        }
    }

    private String normalizeText(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String requireReason(String reason) {
        String normalized = normalizeText(reason);
        if (normalized == null) {
            throw new IllegalArgumentException("Rejection reason is required");
        }
        return normalized;
    }

    private String requireAuthorizationHeader() {
        ServletRequestAttributes attributes =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        if (attributes == null) {
            throw new IllegalStateException("No active request context available");
        }

        HttpServletRequest request = attributes.getRequest();
        String authorizationHeader = request.getHeader("Authorization");

        if (normalizeText(authorizationHeader) == null) {
            throw new IllegalStateException("Missing Authorization header");
        }

        return authorizationHeader;
    }
}

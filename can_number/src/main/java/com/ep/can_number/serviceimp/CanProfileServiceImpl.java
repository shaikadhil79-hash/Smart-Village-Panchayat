package com.ep.can_number.serviceimp;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.Set;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.ep.can_number.dto.CanRegistrationRequest;
import com.ep.can_number.dto.CanRecoveryRequest;
import com.ep.can_number.dto.CanRecoveryResponse;
import com.ep.can_number.dto.CanResponse;
import com.ep.can_number.entity.CanProfile;
import com.ep.can_number.repository.CanProfileRepository;
import com.ep.can_number.service.CanProfileService;

@Service
public class CanProfileServiceImpl implements CanProfileService {
    private static final Logger log = LoggerFactory.getLogger(CanProfileServiceImpl.class);
    private static final Set<String> ADMIN_LOOKUP_ROLES = Set.of(
            "ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN", "MANAGER", "VERIFIER", "OFFICER", "STAFF", "COLLECTOR", "SERVICE"
    );

    private final CanProfileRepository canProfileRepository;

    public CanProfileServiceImpl(CanProfileRepository canProfileRepository) {
        this.canProfileRepository = canProfileRepository;
    }

    @Override
    public CanResponse register(Long authenticatedUserId, CanRegistrationRequest request) {
        Long targetUserId = resolveTargetUserId(authenticatedUserId, request.getUserId());
        if (canProfileRepository.existsByUserId(targetUserId)) {
            throw new IllegalStateException("CAN profile already exists for this user");
        }

        String aadhaarNumber = requireDigits(request.getAadhaarNumber(), 12, "Aadhaar number must contain 12 digits");
        String mobileNumber = requireDigits(request.getMobileNumber(), 10, "Mobile number must contain 10 digits");

        if (canProfileRepository.existsByAadhaarNumber(aadhaarNumber)) {
            throw new IllegalStateException("A CAN profile already exists for this Aadhaar number");
        }
        if (canProfileRepository.existsByMobileNumber(mobileNumber)) {
            throw new IllegalStateException("A CAN profile already exists for this mobile number");
        }
        String email = normalizeEmail(request.getEmail());
        if (email != null && canProfileRepository.existsByEmail(email)) {
            throw new IllegalStateException("A CAN profile already exists for this email");
        }

        CanProfile profile = new CanProfile();
        applyRequest(profile, request, targetUserId, aadhaarNumber, mobileNumber);
        profile.setCanNumber(generatePlaceholderCanNumber());
        profile = canProfileRepository.save(profile);
        profile.setCanNumber(generateCanNumber(profile.getId()));
        return mapToResponse(canProfileRepository.save(profile));
    }

    @Override
    public CanResponse getByCanNumber(String canNumber) {
        return mapToResponse(getProfileByCanNumber(canNumber));
    }

    @Override
    public CanResponse getByUserId(Long userId) {
        return mapToResponse(getProfileByUserId(userId));
    }

    @Override
    public CanResponse getMyProfile(Long authenticatedUserId) {
        log.info("CAN getMyProfile start userId={}", authenticatedUserId);
        return getByUserId(authenticatedUserId);
    }

    @Override
    public CanRecoveryResponse recoverCan(CanRecoveryRequest request) {
        String aadhaarNumber = requireDigits(
                request == null ? null : request.getAadhaarNumber(),
                12,
                "Aadhaar number must contain 12 digits"
        );
        CanProfile profile = canProfileRepository.findByAadhaarNumber(aadhaarNumber)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "CAN profile not found for this Aadhaar number"));

        CanRecoveryResponse response = new CanRecoveryResponse();
        response.setCanNumber(profile.getCanNumber());
        response.setApplicantName(profile.getApplicantName());
        response.setMobileNumberMasked(maskMobileNumber(profile.getMobileNumber()));
        return response;
    }

    @Override
    public CanResponse update(String canNumber, Long authenticatedUserId, CanRegistrationRequest request) {
        CanProfile profile = getProfileByCanNumber(canNumber);
        if (!profile.getUserId().equals(authenticatedUserId)) {
            throw new AccessDeniedException("You can update only your own CAN profile");
        }

        String aadhaarNumber = requireDigits(request.getAadhaarNumber(), 12, "Aadhaar number must contain 12 digits");
        String mobileNumber = requireDigits(request.getMobileNumber(), 10, "Mobile number must contain 10 digits");

        if (!profile.getAadhaarNumber().equals(aadhaarNumber)
                && canProfileRepository.existsByAadhaarNumber(aadhaarNumber)) {
            throw new IllegalStateException("A CAN profile already exists for this Aadhaar number");
        }
        if (!profile.getMobileNumber().equals(mobileNumber)
                && canProfileRepository.existsByMobileNumber(mobileNumber)) {
            throw new IllegalStateException("A CAN profile already exists for this mobile number");
        }
        String email = normalizeEmail(request.getEmail());
        if (email != null
                && !email.equals(normalizeEmail(profile.getEmail()))
                && canProfileRepository.existsByEmail(email)) {
            throw new IllegalStateException("A CAN profile already exists for this email");
        }

        applyRequest(profile, request, profile.getUserId(), aadhaarNumber, mobileNumber);
        profile.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(canProfileRepository.save(profile));
    }

    private CanProfile getProfileByCanNumber(String canNumber) {
        return canProfileRepository.findByCanNumber(normalizeText(canNumber))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "CAN profile not found"));
    }

    private CanProfile getProfileByUserId(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("User id is required");
        }
        log.info("CAN repository lookup start userId={}", userId);
        CanProfile profile = canProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "CAN profile not found for user"));
        log.info("CAN repository lookup success userId={}, canNumber={}", userId, profile.getCanNumber());
        return profile;
    }

    private Long resolveTargetUserId(Long authenticatedUserId, Long requestedUserId) {
        if (requestedUserId == null) {
            return authenticatedUserId;
        }
        if (!requestedUserId.equals(authenticatedUserId)) {
            throw new AccessDeniedException("You can create a CAN profile only for yourself");
        }
        return requestedUserId;
    }

    private String generateCanNumber(Long id) {
        return "CAN-" + Year.now().getValue() + "-" + String.format("%06d", id);
    }

    private String generatePlaceholderCanNumber() {
        return "TMP-" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
    }

    public void ensureLookupAllowed(Long authenticatedUserId, String authenticatedRole, Long targetUserId) {
        if (authenticatedUserId == null) {
            throw new AccessDeniedException("Authentication is required");
        }

        if (authenticatedUserId.equals(targetUserId)) {
            return;
        }

        if (!ADMIN_LOOKUP_ROLES.contains(normalizeRole(authenticatedRole))) {
            throw new AccessDeniedException("You are not allowed to access this CAN profile");
        }
    }

    public Long getUserIdForCanNumber(String canNumber) {
        return getProfileByCanNumber(canNumber).getUserId();
    }

    private String requireText(String value, String message) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            throw new IllegalArgumentException(message);
        }
        return normalized;
    }

    private String requireDigits(String value, int length, String message) {
        String digits = normalizeDigits(value);
        if (digits == null || digits.length() != length) {
            throw new IllegalArgumentException(message);
        }
        return digits;
    }

    private String requirePinCode(String value, String message) {
        return requireDigits(value, 6, message);
    }

    private String normalizeDigits(String value) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            return null;
        }
        String digits = normalized.replaceAll("\\D", "");
        return digits.isEmpty() ? null : digits;
    }

    private String normalizeText(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeRole(String role) {
        return role == null ? "" : role.trim().toUpperCase();
    }

    private String normalizeEmail(String email) {
        String normalized = normalizeText(email);
        return normalized == null ? null : normalized.toLowerCase();
    }

    private String maskAadhaar(String aadhaarNumber) {
        if (aadhaarNumber == null || aadhaarNumber.length() < 4) {
            return null;
        }
        return "XXXXXXXX" + aadhaarNumber.substring(aadhaarNumber.length() - 4);
    }

    private String maskMobileNumber(String mobileNumber) {
        if (mobileNumber == null || mobileNumber.length() < 4) {
            return null;
        }
        return "XXXXXX" + mobileNumber.substring(mobileNumber.length() - 4);
    }

    private void copyCurrentAddressToPermanent(CanProfile profile) {
        profile.setPermanentState(profile.getCurrentState());
        profile.setPermanentDistrict(profile.getCurrentDistrict());
        profile.setPermanentTaluk(profile.getCurrentTaluk());
        profile.setPermanentRevenueVillage(profile.getCurrentRevenueVillage());
        profile.setPermanentAdminUnit(profile.getCurrentAdminUnit());
        profile.setPermanentWardArea(profile.getCurrentWardArea());
        profile.setPermanentStreetName(profile.getCurrentStreetName());
        profile.setPermanentLocality(profile.getCurrentLocality());
        profile.setPermanentBlockName(profile.getCurrentBlockName());
        profile.setPermanentBuildingNumber(profile.getCurrentBuildingNumber());
        profile.setPermanentPinCode(profile.getCurrentPinCode());
    }

    private void applyRequest(CanProfile profile,
                              CanRegistrationRequest request,
                              Long userId,
                              String aadhaarNumber,
                              String mobileNumber) {
        profile.setUserId(userId);
        profile.setDocumentType1(requireText(request.getDocumentType1(), "Document type 1 is required"));
        profile.setDocumentType2(normalizeText(request.getDocumentType2()));
        profile.setAadhaarNumber(aadhaarNumber);
        profile.setSecondaryDocumentNumber(normalizeText(request.getSecondaryDocumentNumber()));
        profile.setApplicantName(requireText(request.getApplicantName(), "Applicant name is required"));
        profile.setApplicantInitial(normalizeText(request.getApplicantInitial()));
        profile.setGender(requireText(request.getGender(), "Gender is required"));
        profile.setMaritalStatus(requireText(request.getMaritalStatus(), "Marital status is required"));
        if (request.getDateOfBirth() == null) {
            throw new IllegalArgumentException("Date of birth is required");
        }
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setRelationship(requireText(request.getRelationship(), "Relationship is required"));
        profile.setFatherOrGuardianName(requireText(request.getFatherOrGuardianName(), "Father or guardian name is required"));
        profile.setMotherName(requireText(request.getMotherName(), "Mother name is required"));
        profile.setReligion(requireText(request.getReligion(), "Religion is required"));
        profile.setCommunity(requireText(request.getCommunity(), "Community is required"));
        profile.setOccupation(requireText(request.getOccupation(), "Occupation is required"));
        profile.setEducationQualification(normalizeText(request.getEducationQualification()));

        profile.setCurrentState(requireText(request.getCurrentState(), "Current state is required"));
        profile.setCurrentDistrict(requireText(request.getCurrentDistrict(), "Current district is required"));
        profile.setCurrentTaluk(normalizeText(request.getCurrentTaluk()));
        profile.setCurrentRevenueVillage(requireText(request.getCurrentRevenueVillage(), "Current revenue village is required"));
        profile.setCurrentAdminUnit(normalizeText(request.getCurrentAdminUnit()));
        profile.setCurrentWardArea(normalizeText(request.getCurrentWardArea()));
        profile.setCurrentStreetName(requireText(request.getCurrentStreetName(), "Current street name is required"));
        profile.setCurrentLocality(requireText(request.getCurrentLocality(), "Current locality is required"));
        profile.setCurrentBlockName(normalizeText(request.getCurrentBlockName()));
        profile.setCurrentBuildingNumber(requireText(request.getCurrentBuildingNumber(), "Current building number is required"));
        profile.setCurrentPinCode(requirePinCode(request.getCurrentPinCode(), "Current pin code must contain 6 digits"));

        boolean sameAsCurrent = Boolean.TRUE.equals(request.getPermanentAddressSameAsCurrent());
        profile.setPermanentAddressSameAsCurrent(sameAsCurrent);
        if (sameAsCurrent) {
            copyCurrentAddressToPermanent(profile);
        } else {
            profile.setPermanentState(requireText(request.getPermanentState(), "Permanent state is required"));
            profile.setPermanentDistrict(requireText(request.getPermanentDistrict(), "Permanent district is required"));
            profile.setPermanentTaluk(normalizeText(request.getPermanentTaluk()));
            profile.setPermanentRevenueVillage(requireText(request.getPermanentRevenueVillage(), "Permanent revenue village is required"));
            profile.setPermanentAdminUnit(normalizeText(request.getPermanentAdminUnit()));
            profile.setPermanentWardArea(normalizeText(request.getPermanentWardArea()));
            profile.setPermanentStreetName(requireText(request.getPermanentStreetName(), "Permanent street name is required"));
            profile.setPermanentLocality(requireText(request.getPermanentLocality(), "Permanent locality is required"));
            profile.setPermanentBlockName(normalizeText(request.getPermanentBlockName()));
            profile.setPermanentBuildingNumber(requireText(request.getPermanentBuildingNumber(), "Permanent building number is required"));
            profile.setPermanentPinCode(requirePinCode(request.getPermanentPinCode(), "Permanent pin code must contain 6 digits"));
        }

        profile.setPhoneNumber(normalizeDigits(request.getPhoneNumber()));
        profile.setMobileNumber(mobileNumber);
        profile.setEmail(normalizeEmail(request.getEmail()));
    }

    private CanResponse mapToResponse(CanProfile profile) {
        CanResponse response = new CanResponse();
        response.setId(profile.getId());
        response.setCanNumber(profile.getCanNumber());
        response.setUserId(profile.getUserId());
        response.setDocumentType1(profile.getDocumentType1());
        response.setDocumentType2(profile.getDocumentType2());
        response.setAadhaarNumberMasked(maskAadhaar(profile.getAadhaarNumber()));
        response.setSecondaryDocumentNumber(profile.getSecondaryDocumentNumber());
        response.setApplicantName(profile.getApplicantName());
        response.setApplicantInitial(profile.getApplicantInitial());
        response.setGender(profile.getGender());
        response.setMaritalStatus(profile.getMaritalStatus());
        response.setDateOfBirth(profile.getDateOfBirth());
        response.setRelationship(profile.getRelationship());
        response.setFatherOrGuardianName(profile.getFatherOrGuardianName());
        response.setMotherName(profile.getMotherName());
        response.setReligion(profile.getReligion());
        response.setCommunity(profile.getCommunity());
        response.setOccupation(profile.getOccupation());
        response.setEducationQualification(profile.getEducationQualification());
        response.setCurrentState(profile.getCurrentState());
        response.setCurrentDistrict(profile.getCurrentDistrict());
        response.setCurrentTaluk(profile.getCurrentTaluk());
        response.setCurrentRevenueVillage(profile.getCurrentRevenueVillage());
        response.setCurrentAdminUnit(profile.getCurrentAdminUnit());
        response.setCurrentWardArea(profile.getCurrentWardArea());
        response.setCurrentStreetName(profile.getCurrentStreetName());
        response.setCurrentLocality(profile.getCurrentLocality());
        response.setCurrentBlockName(profile.getCurrentBlockName());
        response.setCurrentBuildingNumber(profile.getCurrentBuildingNumber());
        response.setCurrentPinCode(profile.getCurrentPinCode());
        response.setPermanentAddressSameAsCurrent(profile.getPermanentAddressSameAsCurrent());
        response.setPermanentState(profile.getPermanentState());
        response.setPermanentDistrict(profile.getPermanentDistrict());
        response.setPermanentTaluk(profile.getPermanentTaluk());
        response.setPermanentRevenueVillage(profile.getPermanentRevenueVillage());
        response.setPermanentAdminUnit(profile.getPermanentAdminUnit());
        response.setPermanentWardArea(profile.getPermanentWardArea());
        response.setPermanentStreetName(profile.getPermanentStreetName());
        response.setPermanentLocality(profile.getPermanentLocality());
        response.setPermanentBlockName(profile.getPermanentBlockName());
        response.setPermanentBuildingNumber(profile.getPermanentBuildingNumber());
        response.setPermanentPinCode(profile.getPermanentPinCode());
        response.setPhoneNumber(profile.getPhoneNumber());
        response.setMobileNumber(profile.getMobileNumber());
        response.setEmail(profile.getEmail());
        response.setCreatedAt(profile.getCreatedAt());
        response.setUpdatedAt(profile.getUpdatedAt());
        return response;
    }
}

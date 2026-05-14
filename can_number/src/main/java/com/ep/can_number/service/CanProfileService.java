package com.ep.can_number.service;

import com.ep.can_number.dto.CanRegistrationRequest;
import com.ep.can_number.dto.CanRecoveryRequest;
import com.ep.can_number.dto.CanRecoveryResponse;
import com.ep.can_number.dto.CanResponse;

public interface CanProfileService {

    CanResponse register(Long authenticatedUserId, CanRegistrationRequest request);

    CanResponse getByCanNumber(String canNumber);

    CanResponse getByUserId(Long userId);

    CanResponse getMyProfile(Long authenticatedUserId);

    CanRecoveryResponse recoverCan(CanRecoveryRequest request);

    CanResponse update(String canNumber, Long authenticatedUserId, CanRegistrationRequest request);

    void ensureLookupAllowed(Long authenticatedUserId, String authenticatedRole, Long targetUserId);

    Long getUserIdForCanNumber(String canNumber);
}

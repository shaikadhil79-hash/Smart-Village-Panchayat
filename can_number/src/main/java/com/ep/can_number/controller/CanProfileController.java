package com.ep.can_number.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ep.can_number.dto.CanRegistrationRequest;
import com.ep.can_number.dto.CanRecoveryRequest;
import com.ep.can_number.dto.CanRecoveryResponse;
import com.ep.can_number.dto.CanResponse;
import com.ep.can_number.service.CanProfileService;
import com.ep.can_number.util.JwtUtil;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/can")
public class CanProfileController {
    private static final Logger log = LoggerFactory.getLogger(CanProfileController.class);

    private final CanProfileService canProfileService;
    private final JwtUtil jwtUtil;

    public CanProfileController(CanProfileService canProfileService,
                                JwtUtil jwtUtil) {
        this.canProfileService = canProfileService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public CanResponse register(@RequestBody CanRegistrationRequest request,
                                HttpServletRequest httpRequest) {
        return canProfileService.register(extractRequesterId(httpRequest), request);
    }

    @GetMapping("/{canNumber}")
    public CanResponse getByCanNumber(@PathVariable String canNumber,
                                      HttpServletRequest httpRequest) {
        Long requesterId = extractRequesterId(httpRequest);
        canProfileService.ensureLookupAllowed(
                requesterId,
                extractRequesterRole(httpRequest),
                canProfileService.getUserIdForCanNumber(canNumber)
        );
        return canProfileService.getByCanNumber(canNumber);
    }

    @GetMapping("/user/{userId}")
    public CanResponse getByUserId(@PathVariable Long userId,
                                   HttpServletRequest httpRequest) {
        canProfileService.ensureLookupAllowed(
                extractRequesterId(httpRequest),
                extractRequesterRole(httpRequest),
                userId
        );
        return canProfileService.getByUserId(userId);
    }

    @GetMapping("/me")
    public CanResponse getMyProfile(HttpServletRequest httpRequest) {
        return canProfileService.getMyProfile(extractRequesterId(httpRequest));
    }

    @PostMapping("/recover")
    public CanRecoveryResponse recoverCan(@RequestBody CanRecoveryRequest request) {
        return canProfileService.recoverCan(request);
    }

    @PutMapping("/{canNumber}")
    public CanResponse update(@PathVariable String canNumber,
                              @RequestBody CanRegistrationRequest request,
                              HttpServletRequest httpRequest) {
        return canProfileService.update(
                canNumber,
                extractRequesterId(httpRequest),
                request
        );
    }

    private Long extractRequesterId(HttpServletRequest request) {
        String token = extractBearerToken(request);
        log.info("CAN auth request path={}, tokenPrefix={}",
                request.getRequestURI(),
                token.length() > 20 ? token.substring(0, 20) : token);

        boolean tokenValid = jwtUtil.isTokenValid(token);
        log.info("CAN auth token valid={}", tokenValid);
        if (!tokenValid) {
            throw new AccessDeniedException("Invalid or expired token");
        }

        try {
            String userId = jwtUtil.extractUserId(token);
            log.info("CAN auth extracted userId={}", userId);
            return Long.parseLong(userId);
        } catch (NumberFormatException ex) {
            log.warn("CAN auth failed to parse userId from token", ex);
            throw new AccessDeniedException("Invalid authenticated user context");
        }
    }

    private String extractRequesterRole(HttpServletRequest request) {
        String token = extractBearerToken(request);
        boolean tokenValid = jwtUtil.isTokenValid(token);
        log.info("CAN auth role lookup valid={}", tokenValid);
        if (!tokenValid) {
            throw new AccessDeniedException("Invalid or expired token");
        }
        String role = jwtUtil.extractRole(token);
        log.info("CAN auth extracted role={}", role);
        return role;
    }

    private String extractBearerToken(HttpServletRequest request) {
        String authorizationHeader = request.getHeader("Authorization");
        log.info("CAN auth header present={}, headerPrefix={}",
                authorizationHeader != null,
                authorizationHeader != null && authorizationHeader.length() > 20
                        ? authorizationHeader.substring(0, 20)
                        : authorizationHeader);
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new AccessDeniedException("Missing Authorization header");
        }
        return authorizationHeader.substring(7);
    }
}

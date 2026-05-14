package com.epanchayat.backend.serviceImp;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.epanchayat.backend.dto.AnnouncementPublishedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintCreatedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintStatusNotificationRequest;
import com.epanchayat.backend.dto.NotificationResponse;
import com.epanchayat.backend.dto.UserDTO;
import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.entity.Notification;
import com.epanchayat.backend.enums.NotificationModule;
import com.epanchayat.backend.feign.UserFeignClient;
import com.epanchayat.backend.repository.NotificationRepository;
import com.epanchayat.backend.service.NotificationService;

import jakarta.servlet.http.HttpServletRequest;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Set<String> CITIZEN_ROLES = Set.of("CITIZEN", "USER");
    private static final Set<String> WORKER_ROLES = Set.of("WORKER", "STAFF", "SERVICE", "COLLECTOR", "VOLUNTEER", "OFFICER");
    private static final Set<String> REVIEWER_ROLES = Set.of("MANAGER", "PANCHAYAT_ADMIN", "ADMIN", "SUPER_ADMIN");
    private static final Set<String> ADMIN_ROLES = Set.of("PANCHAYAT_ADMIN", "ADMIN", "SUPER_ADMIN");
    private static final Set<String> COMPLAINT_CREATED_ROLES = Set.of("CITIZEN", "USER", "MANAGER", "PANCHAYAT_ADMIN");

    private final NotificationRepository notificationRepository;
    private final UserFeignClient userFeignClient;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                   UserFeignClient userFeignClient) {
        this.notificationRepository = notificationRepository;
        this.userFeignClient = userFeignClient;
    }

    @Override
    public List<NotificationResponse> getMyNotifications() {
        Long userId = requireAuthenticatedUserId();
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public long getMyUnreadCount() {
        return notificationRepository.countByRecipientIdAndReadFalse(requireAuthenticatedUserId());
    }

    @Override
    public NotificationResponse markAsRead(Long notificationId) {
        Long userId = requireAuthenticatedUserId();
        Long id = notificationId == null ? 0L : notificationId;
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));

        if (!userId.equals(notification.getRecipientId())) {
            throw new AccessDeniedException("You can only mark your own notifications as read");
        }

        notification.setRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    @Override
    public void markAllAsRead() {
        Long userId = requireAuthenticatedUserId();
        List<Notification> notifications =
                notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(userId);

        if (notifications.isEmpty()) {
            return;
        }

        notifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Override
    public void notifyComplaintCreated(ComplaintCreatedNotificationRequest request) {
        List<UserDTO> users = getAllUsers();
        Set<Long> recipientIds = new LinkedHashSet<>();

        for (UserDTO user : users) {
            if (user == null || user.getId() == null) {
                continue;
            }

            String role = normalizeRole(user.getRole());
            if (!COMPLAINT_CREATED_ROLES.contains(role)) {
                continue;
            }

            if (request.getPanchayatId() != null
                    && user.getPanchayatId() != null
                    && !request.getPanchayatId().equals(user.getPanchayatId())) {
                continue;
            }

            if (recipientIds.add(user.getId())) {
                createNotification(
                        user.getId(),
                        role,
                        "New complaint raised",
                        buildComplaintCreatedMessage(request),
                        NotificationModule.COMPLAINT,
                        "COMPLAINT_CREATED",
                        request.getComplaintId());
            }
        }
    }

    @Override
    public void notifyComplaintStatusChanged(ComplaintStatusNotificationRequest request) {
        if (request.getCitizenId() == null) {
            return;
        }

        createNotification(
                request.getCitizenId(),
                "CITIZEN",
                "Complaint status updated",
                "Your complaint \"" + safeText(request.getComplaintTitle()) + "\" is now "
                        + formatLabel(request.getStatus()) + ".",
                NotificationModule.COMPLAINT,
                "COMPLAINT_STATUS_UPDATED",
                request.getComplaintId());
    }

    @Override
    public void notifyCertificateSubmitted(CertificateApplication application) {
        if (application == null || application.getUserId() == null) {
            return;
        }

        createNotification(
                application.getUserId(),
                "CITIZEN",
                "Certificate submitted",
                safeText(application.getCertificateType()) + " certificate application submitted successfully.",
                NotificationModule.CERTIFICATE,
                "CERTIFICATE_CREATED",
                application.getId());
    }

    @Override
    public void notifyCertificateStatusChanged(CertificateApplication application) {
        if (application == null || application.getUserId() == null) {
            return;
        }

        createNotification(
                application.getUserId(),
                "CITIZEN",
                "Certificate status updated",
                safeText(application.getCertificateType()) + " certificate is now "
                        + formatLabel(application.getStatus() == null ? null : application.getStatus().name()) + ".",
                NotificationModule.CERTIFICATE,
                "CERTIFICATE_STATUS_UPDATED",
                application.getId());
    }

    @Override
    public void notifyAnnouncementPublished(AnnouncementPublishedNotificationRequest request) {
        List<UserDTO> users = getAllUsers();
        String audience = normalizeRole(request.getAudience());

        for (UserDTO user : users) {
            if (user == null || user.getId() == null) {
                continue;
            }

            String role = normalizeRole(user.getRole());
            if (!matchesAnnouncementAudience(role, audience)) {
                continue;
            }

            createNotification(
                    user.getId(),
                    role,
                    "New announcement",
                    "New announcement published: \"" + safeText(request.getTitle()) + "\".",
                    NotificationModule.ANNOUNCEMENT,
                    "ANNOUNCEMENT_PUBLISHED",
                    request.getAnnouncementId());
        }
    }

    private boolean matchesAnnouncementAudience(String role, String audience) {
        if ("ALL".equals(audience)) {
            return true;
        }
        if ("CITIZEN".equals(audience)) {
            return CITIZEN_ROLES.contains(role);
        }
        if ("WORKER".equals(audience)) {
            return WORKER_ROLES.contains(role);
        }
        if ("REVIEWER".equals(audience)) {
            return REVIEWER_ROLES.contains(role);
        }
        if ("ADMIN".equals(audience)) {
            return ADMIN_ROLES.contains(role);
        }
        return false;
    }

    private String buildComplaintCreatedMessage(ComplaintCreatedNotificationRequest request) {
        String title = safeText(request.getComplaintTitle());
        String category = normalizeText(request.getCategory());
        if (category == null) {
            return "A new complaint has been raised: \"" + title + "\".";
        }
        return "A new " + category.toLowerCase(Locale.ROOT) + " complaint has been raised: \"" + title + "\".";
    }

    private List<UserDTO> getAllUsers() {
        return userFeignClient.getAllUsers(requireAuthorizationHeader());
    }

    private void createNotification(Long recipientId,
                                    String recipientRole,
                                    String title,
                                    String message,
                                    NotificationModule module,
                                    String eventType,
                                    Long referenceId) {
        Notification notification = new Notification();
        notification.setRecipientId(recipientId);
        notification.setRecipientRole(recipientRole);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setModule(module);
        notification.setEventType(eventType);
        notification.setReferenceId(referenceId);
        notification.setRead(false);
        notificationRepository.save(notification);
    }

    private NotificationResponse toResponse(Notification notification) {
        NotificationResponse response = new NotificationResponse();
        response.setId(notification.getId());
        response.setRecipientId(notification.getRecipientId());
        response.setTitle(notification.getTitle());
        response.setMessage(notification.getMessage());
        response.setModule(notification.getModule());
        response.setEventType(notification.getEventType());
        response.setReferenceId(notification.getReferenceId());
        response.setRead(notification.isRead());
        response.setCreatedAt(notification.getCreatedAt());
        return response;
    }

    private Long requireAuthenticatedUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new AccessDeniedException("Authentication is required");
        }

        try {
            return Long.parseLong(String.valueOf(authentication.getPrincipal()));
        } catch (NumberFormatException ex) {
            throw new AccessDeniedException("Invalid authenticated user context");
        }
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

    private String normalizeRole(String role) {
        return role == null ? "" : role.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeText(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String formatLabel(String value) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            return "updated";
        }
        return normalized.replace('_', ' ').toLowerCase(Locale.ROOT);
    }

    private String safeText(String value) {
        String normalized = normalizeText(value);
        return normalized == null ? "Untitled" : normalized;
    }
}

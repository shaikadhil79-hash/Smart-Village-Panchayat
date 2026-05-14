package com.ep.announcement.serviceimp;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.ep.announcement.dto.AnnouncementRequest;
import com.ep.announcement.dto.AnnouncementPublishedNotificationRequest;
import com.ep.announcement.dto.UserDTO;
import com.ep.announcement.entity.Announcement;
import com.ep.announcement.enums.AnnouncementAudience;
import com.ep.announcement.feign.NotificationFeignClient;
import com.ep.announcement.feign.UserFeignClient;
import com.ep.announcement.repository.AnnouncementRepository;
import com.ep.announcement.service.AnnouncementService;

import jakarta.servlet.http.HttpServletRequest;

@Service
public class AnnouncementServiceImpl implements AnnouncementService {

    private static final Logger log = LoggerFactory.getLogger(AnnouncementServiceImpl.class);

    private final AnnouncementRepository announcementRepository;
    private final UserFeignClient userFeignClient;
    private final NotificationFeignClient notificationFeignClient;

    public AnnouncementServiceImpl(AnnouncementRepository announcementRepository,
                                   UserFeignClient userFeignClient,
                                   NotificationFeignClient notificationFeignClient) {
        this.announcementRepository = announcementRepository;
        this.userFeignClient = userFeignClient;
        this.notificationFeignClient = notificationFeignClient;
    }

    @Override
    public List<Announcement> getPublishedAnnouncements(AnnouncementAudience audience) {
        AnnouncementAudience targetAudience = audience == null ? AnnouncementAudience.ALL : audience;
        return announcementRepository.findByActiveTrueOrderByPublishedDateDescCreatedAtDesc()
                .stream()
                .filter(item -> matchesAudience(item.getAudience(), targetAudience))
                .toList();
    }

    @Override
    public List<Announcement> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByPublishedDateDescCreatedAtDesc();
    }

    @Override
    public Announcement createAnnouncement(AnnouncementRequest request) {
        UserDTO actor = requirePublisher(request.getActorId());

        Announcement announcement = new Announcement();
        applyRequest(announcement, request);
        announcement.setCreatedBy(actor.getId());
        announcement.setActive(Boolean.TRUE);

        Announcement saved = announcementRepository.save(announcement);
        publishAnnouncementNotification(saved);
        return saved;
    }

    @Override
    public Announcement updateAnnouncement(Long id, AnnouncementRequest request) {
        requirePublisher(request.getActorId());
        Announcement announcement = getAnnouncement(id);
        applyRequest(announcement, request);
        @SuppressWarnings("null")
        Announcement saved = announcementRepository.save(announcement);
        return saved;
    }

    @Override
    @SuppressWarnings("null")
    public void deleteAnnouncement(Long id, Long actorId) {
        requirePublisher(actorId);
        Announcement announcement = getAnnouncement(id);
        announcementRepository.delete(announcement);
    }

    private Announcement getAnnouncement(Long id) {
        Long announcementId = id == null ? 0L : id;
        return announcementRepository.findById(announcementId)
                .orElseThrow(() -> new RuntimeException("Announcement not found"));
    }

    private void applyRequest(Announcement announcement, AnnouncementRequest request) {
        announcement.setTitle(requireText(request.getTitle(), "Announcement title is required"));
        announcement.setCategory(requireText(request.getCategory(), "Announcement category is required"));
        announcement.setSummary(requireText(request.getSummary(), "Announcement summary is required"));
        announcement.setContent(normalizeText(request.getContent()));
        announcement.setAudience(request.getAudience() == null ? AnnouncementAudience.ALL : request.getAudience());
        announcement.setPublishedDate(request.getPublishedDate());
        announcement.setActive(Boolean.TRUE);
    }

    private boolean matchesAudience(AnnouncementAudience currentAudience, AnnouncementAudience requestedAudience) {
        AnnouncementAudience effectiveAudience = currentAudience == null ? AnnouncementAudience.ALL : currentAudience;
        if (effectiveAudience == AnnouncementAudience.ALL) {
            return true;
        }
        return effectiveAudience == requestedAudience;
    }

    private UserDTO requirePublisher(Long actorId) {
        if (actorId == null) {
            throw new IllegalArgumentException("Actor id is required");
        }

        String authorizationHeader = requireAuthorizationHeader();
        UserDTO actor = userFeignClient.getUserById(actorId, authorizationHeader);

        if (actor == null || actor.getId() == null) {
            throw new IllegalArgumentException("Publisher account not found");
        }

        String role = normalizeText(actor.getRole());
        if (!"SUPER_ADMIN".equalsIgnoreCase(role)
                && !"ADMIN".equalsIgnoreCase(role)
                && !"PANCHAYAT_ADMIN".equalsIgnoreCase(role)
                && !"MANAGER".equalsIgnoreCase(role)) {
            throw new SecurityException("Only management roles can publish announcements");
        }

        return actor;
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

    private String requireText(String value, String message) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            throw new IllegalArgumentException(message);
        }
        return normalized;
    }

    private String normalizeText(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private void publishAnnouncementNotification(Announcement announcement) {
        try {
            AnnouncementPublishedNotificationRequest notification = new AnnouncementPublishedNotificationRequest();
            notification.setAnnouncementId(announcement.getId());
            notification.setTitle(announcement.getTitle());
            notification.setAudience((announcement.getAudience() == null
                    ? AnnouncementAudience.ALL
                    : announcement.getAudience()).name());
            notificationFeignClient.notifyAnnouncementPublished(notification);
        } catch (Exception ex) {
            log.warn("Failed to publish announcement notification for announcement {}", announcement.getId(), ex);
        }
    }
}

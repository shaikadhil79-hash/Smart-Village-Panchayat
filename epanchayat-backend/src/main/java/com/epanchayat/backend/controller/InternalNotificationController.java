package com.epanchayat.backend.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.epanchayat.backend.dto.AnnouncementPublishedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintCreatedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintStatusNotificationRequest;
import com.epanchayat.backend.service.NotificationService;

@RestController
@RequestMapping("/api/internal/notifications")
public class InternalNotificationController {

    private final NotificationService notificationService;

    public InternalNotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping("/complaints/created")
    public void notifyComplaintCreated(@RequestBody ComplaintCreatedNotificationRequest request) {
        notificationService.notifyComplaintCreated(request);
    }

    @PostMapping("/complaints/status")
    public void notifyComplaintStatusChanged(@RequestBody ComplaintStatusNotificationRequest request) {
        notificationService.notifyComplaintStatusChanged(request);
    }

    @PostMapping("/announcements/published")
    public void notifyAnnouncementPublished(@RequestBody AnnouncementPublishedNotificationRequest request) {
        notificationService.notifyAnnouncementPublished(request);
    }
}

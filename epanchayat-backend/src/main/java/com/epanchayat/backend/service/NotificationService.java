package com.epanchayat.backend.service;

import java.util.List;

import com.epanchayat.backend.dto.AnnouncementPublishedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintCreatedNotificationRequest;
import com.epanchayat.backend.dto.ComplaintStatusNotificationRequest;
import com.epanchayat.backend.dto.NotificationResponse;
import com.epanchayat.backend.entity.CertificateApplication;

public interface NotificationService {

    List<NotificationResponse> getMyNotifications();

    long getMyUnreadCount();

    NotificationResponse markAsRead(Long notificationId);

    void markAllAsRead();

    void notifyComplaintCreated(ComplaintCreatedNotificationRequest request);

    void notifyComplaintStatusChanged(ComplaintStatusNotificationRequest request);

    void notifyCertificateSubmitted(CertificateApplication application);

    void notifyCertificateStatusChanged(CertificateApplication application);

    void notifyAnnouncementPublished(AnnouncementPublishedNotificationRequest request);
}

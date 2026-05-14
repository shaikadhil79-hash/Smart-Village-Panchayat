package com.ep.announcement.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.ep.announcement.config.FeignConfig;
import com.ep.announcement.dto.AnnouncementPublishedNotificationRequest;

@FeignClient(name = "CERTIFICATE-SERVICE", configuration = FeignConfig.class)
public interface NotificationFeignClient {

    @PostMapping("/api/internal/notifications/announcements/published")
    void notifyAnnouncementPublished(@RequestBody AnnouncementPublishedNotificationRequest request);
}

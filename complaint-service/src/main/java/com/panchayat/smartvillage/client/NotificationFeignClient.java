package com.panchayat.smartvillage.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.panchayat.smartvillage.config.FeignConfig;
import com.panchayat.smartvillage.dto.ComplaintCreatedNotificationRequest;
import com.panchayat.smartvillage.dto.ComplaintStatusNotificationRequest;

@FeignClient(name = "CERTIFICATE-SERVICE", configuration = FeignConfig.class)
public interface NotificationFeignClient {

    @PostMapping("/api/internal/notifications/complaints/created")
    void notifyComplaintCreated(@RequestBody ComplaintCreatedNotificationRequest request);

    @PostMapping("/api/internal/notifications/complaints/status")
    void notifyComplaintStatusChanged(@RequestBody ComplaintStatusNotificationRequest request);
}

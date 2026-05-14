package com.panchayat.smartvillage.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import com.panchayat.smartvillage.config.FeignConfig;
import com.panchayat.smartvillage.dto.LocationDTO;

@FeignClient(name = "MASTER-SERVICE", configuration = FeignConfig.class)
public interface MasterFeignClient {

    // 🔥 BEST API (single call)
    @GetMapping("/api/master/location/full/{wardId}")
    LocationDTO getFullLocation(@PathVariable Long wardId);
}

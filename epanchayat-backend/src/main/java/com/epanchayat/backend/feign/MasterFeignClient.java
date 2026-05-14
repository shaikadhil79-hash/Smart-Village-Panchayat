package com.epanchayat.backend.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.epanchayat.backend.dto.LocationDTO;

@FeignClient(name = "MASTER-SERVICE")
public interface MasterFeignClient {

    @GetMapping("/api/master/location/full/{wardId}")
    LocationDTO getFullLocation(@PathVariable("wardId") Long wardId);
}


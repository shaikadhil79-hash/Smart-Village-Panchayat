package com.panchayat.smartvillage.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.panchayat.smartvillage.config.FeignConfig;
import com.panchayat.smartvillage.dto.UserResponseDTO;
import com.panchayat.smartvillage.dto.WardDTO;

@FeignClient(name = "AUTH-SERVER", configuration = FeignConfig.class)
public interface UserFeignClient {

    // 🔍 Get user by ID (citizen / officer)
    @GetMapping("/api/users/{id}")
    UserResponseDTO getUserById(@PathVariable Long id);
    
    @GetMapping("/api/users/wardid/{userid}")
    WardDTO getWardByUserId(@PathVariable Long userid);


        @GetMapping("/api/users/officer/ward/{wardId}")
        UserResponseDTO getOfficerByWardId(@PathVariable("wardId") Long wardId);

    
}

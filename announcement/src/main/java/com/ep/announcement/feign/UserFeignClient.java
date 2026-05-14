package com.ep.announcement.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import com.ep.announcement.config.FeignConfig;
import com.ep.announcement.dto.UserDTO;

@FeignClient(name = "AUTH-SERVER", configuration = FeignConfig.class)
public interface UserFeignClient {

    @GetMapping("/api/users/{id}")
    UserDTO getUserById(@PathVariable("id") Long id,
                        @RequestHeader("Authorization") String authorizationHeader);
}

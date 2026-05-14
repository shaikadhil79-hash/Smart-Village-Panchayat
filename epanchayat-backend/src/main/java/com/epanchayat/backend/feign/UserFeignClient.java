package com.epanchayat.backend.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import com.epanchayat.backend.dto.UserDTO;


@FeignClient(name = "AUTH-SERVER")
public interface UserFeignClient {

    @GetMapping("/api/users/{id}")
    UserDTO getUserById(@PathVariable("id") Long id,
                        @RequestHeader("Authorization") String authorizationHeader);
    

    @GetMapping("/api/users/officer/ward/{wardId}")
    UserDTO getOfficerByWardId(@PathVariable("wardId") Long wardId,
                               @RequestHeader("Authorization") String authorizationHeader);

    @GetMapping("/api/users")
    List<UserDTO> getAllUsers(@RequestHeader("Authorization") String authorizationHeader);
}

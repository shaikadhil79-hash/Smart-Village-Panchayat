package com.ep.EPauth_server.service;

import java.util.List;

import com.ep.EPauth_server.dto.LoginRequestDTO;
import com.ep.EPauth_server.dto.LoginResponseDTO;
import com.ep.EPauth_server.dto.RegisterRequestDTO;
import com.ep.EPauth_server.dto.UpdateUserRequestDTO;
import com.ep.EPauth_server.dto.UserResponseDTO;
import com.ep.EPauth_server.dto.WardDTO;
import com.ep.EPauth_server.entity.User;

public interface UserService {

    UserResponseDTO register(RegisterRequestDTO dto);

    UserResponseDTO createAdmin(RegisterRequestDTO dto, Long requesterId);

    UserResponseDTO createOfficer(RegisterRequestDTO dto, Long requesterId);

    UserResponseDTO createUserByHierarchy(RegisterRequestDTO dto, Long requesterId);

    UserResponseDTO getUserById(Long id);

    List<UserResponseDTO> getAllUsers();

    UserResponseDTO updateUser(Long targetUserId, UpdateUserRequestDTO dto, Long requesterId);

    void deleteUser(Long id, Long requesterId);
    
  //  String login(LoginRequestDTO dto);
     LoginResponseDTO login(LoginRequestDTO dto);
     
    User getOfficerByWardId(Long wardId);

	WardDTO getWardByUserId(Long id);
}

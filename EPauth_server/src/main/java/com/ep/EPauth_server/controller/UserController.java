package com.ep.EPauth_server.controller;

import java.util.List;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ep.EPauth_server.dto.LoginRequestDTO;
import com.ep.EPauth_server.dto.LoginResponseDTO;
import com.ep.EPauth_server.dto.RegisterRequestDTO;
import com.ep.EPauth_server.dto.UpdateUserRequestDTO;
import com.ep.EPauth_server.dto.UserResponseDTO;
import com.ep.EPauth_server.dto.WardDTO;
import com.ep.EPauth_server.entity.User;
import com.ep.EPauth_server.service.UserService;
import com.ep.EPauth_server.util.JwtUtil;

import jakarta.servlet.http.HttpServletRequest;


@RestController
@RequestMapping("/api/users")
@CrossOrigin("*") // optional for frontend
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    // ================= REGISTER =================

    @PostMapping("/register")
    public ResponseEntity<UserResponseDTO> register(@RequestBody RegisterRequestDTO dto) {
        return ResponseEntity.ok(userService.register(dto));
    }

    @PostMapping("/admin")
    public ResponseEntity<UserResponseDTO> createAdmin(
            @RequestBody RegisterRequestDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.ok(userService.createAdmin(dto, extractRequesterId(request)));
    }

    @PostMapping("/officer")
    public ResponseEntity<UserResponseDTO> createOfficer(
            @RequestBody RegisterRequestDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.ok(userService.createOfficer(dto, extractRequesterId(request)));
    }

    @PostMapping("/hierarchy")
    public ResponseEntity<UserResponseDTO> createUserByHierarchy(
            @RequestBody RegisterRequestDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.ok(userService.createUserByHierarchy(dto, extractRequesterId(request)));
    }

    // ================= GET USER BY ID =================

    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDTO> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    // ================= GET ALL USERS =================

    @GetMapping
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponseDTO> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequestDTO dto,
            HttpServletRequest request) {
        return ResponseEntity.ok(userService.updateUser(id, dto, extractRequesterId(request)));
    }

    // ================= DELETE USER =================

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        userService.deleteUser(id, extractRequesterId(request));
        return ResponseEntity.ok("User deleted successfully");
    }
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody LoginRequestDTO req) {
        LoginResponseDTO response = userService.login(req);
        return ResponseEntity.ok(response);
    }    
    @GetMapping("/officer/ward/{wardId}")
    public ResponseEntity<User> getOfficerByWardId(@PathVariable Long wardId) {
        return ResponseEntity.ok(userService.getOfficerByWardId(wardId));
    }
    
    @GetMapping("/wardid/{userid}")
   public  ResponseEntity<WardDTO> getWardByUserId(@PathVariable Long userid) {
	return  ResponseEntity.ok(userService.getWardByUserId(userid));
    	
    };

    private Long extractRequesterId(HttpServletRequest request) {
        String authorizationHeader = request.getHeader("Authorization");

        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing Authorization header");
        }

        return Long.parseLong(jwtUtil.extractUserId(authorizationHeader.substring(7)));
    }

}

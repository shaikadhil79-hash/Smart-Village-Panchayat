package com.ep.EPauth_server.serviceImp;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ep.EPauth_server.client.FeignClientService;
import com.ep.EPauth_server.dto.LocationDTO;
import com.ep.EPauth_server.dto.LoginRequestDTO;
import com.ep.EPauth_server.dto.LoginResponseDTO;
import com.ep.EPauth_server.dto.RegisterRequestDTO;
import com.ep.EPauth_server.dto.UpdateUserRequestDTO;
import com.ep.EPauth_server.dto.UserResponseDTO;
import com.ep.EPauth_server.dto.WardDTO;
import com.ep.EPauth_server.entity.Role;
import com.ep.EPauth_server.entity.User;
import com.ep.EPauth_server.repo.UserRepo;
import com.ep.EPauth_server.service.AuditLogService;
import com.ep.EPauth_server.service.UserService;
import com.ep.EPauth_server.util.JwtUtil;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private FeignClientService masterFeignClient;

    @Autowired
    private UserRepo userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuditLogService auditLogService;

    @Override
    public UserResponseDTO register(RegisterRequestDTO dto) {
        UserResponseDTO createdUser = createUser(dto, Role.CITIZEN, null);
        auditLogService.log(
                createdUser.getId(),
                "AUTH",
                "REGISTER",
                "USER",
                createdUser.getId(),
                null,
                summarizeUser(createdUser),
                "Public user registration");
        return createdUser;
    }

    @Override
    public UserResponseDTO createAdmin(RegisterRequestDTO dto, Long requesterId) {
        ensureCanCreate(requesterId, Role.ADMIN);
        UserResponseDTO createdUser = createUser(dto, Role.ADMIN, requesterId);
        auditLogService.log(
                requesterId,
                "USER_MANAGEMENT",
                "CREATE_ADMIN",
                "USER",
                createdUser.getId(),
                null,
                summarizeUser(createdUser),
                "Created through admin endpoint");
        return createdUser;
    }

    @Override
    public UserResponseDTO createOfficer(RegisterRequestDTO dto, Long requesterId) {
        ensureCanCreate(requesterId, Role.STAFF);
        UserResponseDTO createdUser = createUser(dto, Role.STAFF, requesterId);
        auditLogService.log(
                requesterId,
                "USER_MANAGEMENT",
                "CREATE_OFFICER",
                "USER",
                createdUser.getId(),
                null,
                summarizeUser(createdUser),
                "Created through officer endpoint");
        return createdUser;
    }

    @Override
    public UserResponseDTO createUserByHierarchy(RegisterRequestDTO dto, Long requesterId) {
        Role targetRole = dto.getRole() == null || dto.getRole().isBlank()
                ? Role.USER
                : parseRole(dto.getRole());
        ensureCanCreate(requesterId, targetRole);
        UserResponseDTO createdUser = createUser(dto, targetRole, requesterId);
        auditLogService.log(
                requesterId,
                "USER_MANAGEMENT",
                "CREATE_HIERARCHY_USER",
                "USER",
                createdUser.getId(),
                null,
                summarizeUser(createdUser),
                "Created through hierarchy endpoint");
        return createdUser;
    }

    @Override
    public UserResponseDTO getUserById(Long id) {
        return mapToDTO(getRequiredUser(id));
    }

    @Override
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public UserResponseDTO updateUser(Long targetUserId, UpdateUserRequestDTO dto, Long requesterId) {
        User requester = getRequiredUser(requesterId);
        User targetUser = getRequiredUser(targetUserId);
        String beforeState = summarizeUser(targetUser);

        boolean isAdmin = requester.getRole() == Role.ADMIN
                || requester.getRole() == Role.PANCHAYAT_ADMIN
                || requester.getRole() == Role.SUPER_ADMIN;
        if (!isAdmin && !requester.getId().equals(targetUserId)) {
            throw new RuntimeException("You can update only your own profile");
        }

        if (dto.getPhone() != null && !dto.getPhone().equals(targetUser.getPhone())) {
            userRepository.findByPhone(dto.getPhone())
                    .filter(existing -> !existing.getId().equals(targetUserId))
                    .ifPresent(existing -> {
                        throw new RuntimeException("Phone already exists");
                    });
            targetUser.setPhone(dto.getPhone());
        }

        if (dto.getEmail() != null && !dto.getEmail().equals(targetUser.getEmail())) {
            userRepository.findByEmail(dto.getEmail())
                    .filter(existing -> !existing.getId().equals(targetUserId))
                    .ifPresent(existing -> {
                        throw new RuntimeException("Email already exists");
                    });
            targetUser.setEmail(dto.getEmail());
        }

        if (dto.getUsername() != null) {
            targetUser.setUsername(dto.getUsername());
        }
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            targetUser.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        if (dto.getStateId() != null) {
            targetUser.setStateId(dto.getStateId());
        }
        if (dto.getDistrictId() != null) {
            targetUser.setDistrictId(dto.getDistrictId());
        }
        if (dto.getPanchayatId() != null) {
            targetUser.setPanchayatId(dto.getPanchayatId());
        }
        if (dto.getVillageId() != null) {
            targetUser.setVillageId(dto.getVillageId());
        }
        if (dto.getWardId() != null) {
            targetUser.setWardId(dto.getWardId());
        }
        if (dto.getLatitude() != null) {
            targetUser.setCurrentLatitude(dto.getLatitude());
        }
        if (dto.getLongitude() != null) {
            targetUser.setCurrentLongitude(dto.getLongitude());
        }
        if (isAdmin && dto.getActive() != null) {
            targetUser.setActive(dto.getActive());
        }

        if (dto.getRole() != null) {
            if (!isAdmin) {
                throw new RuntimeException("Only admin can change user roles");
            }

            Role requestedRole = parseRole(dto.getRole());
            boolean allowedRoleChange =
                    (targetUser.getRole() == Role.CITIZEN && requestedRole == Role.STAFF)
                    || (targetUser.getRole() == Role.STAFF && requestedRole == Role.CITIZEN)
                    || targetUser.getRole() == requestedRole;

            if (!allowedRoleChange) {
                throw new RuntimeException("Admin can change role only between CITIZEN and STAFF");
            }

            targetUser.setRole(requestedRole);
        }

        @SuppressWarnings("null")
        User savedUser = userRepository.save(targetUser);
        auditLogService.log(
                requesterId,
                "USER_MANAGEMENT",
                "UPDATE_USER",
                "USER",
                targetUserId,
                beforeState,
                summarizeUser(savedUser),
                "User profile updated");
        return mapToDTO(targetUser);
    }

    @Override
    public void deleteUser(Long id, Long requesterId) {
        User targetUser = getRequiredUser(id);
        ensureUserDeletionAllowed(requesterId, targetUser);
        String beforeState = summarizeUser(targetUser);
        userRepository.deleteById(id == null ? 0L : id);
        auditLogService.log(
                requesterId,
                "USER_MANAGEMENT",
                "DELETE_USER",
                "USER",
                id,
                beforeState,
                null,
                "User deleted");
    }

    private UserResponseDTO mapToDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();

        dto.setId(user.getId());
        dto.setName(user.getUsername());
        dto.setPhone(user.getPhone());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setStateId(user.getStateId());
        dto.setDistrictId(user.getDistrictId());
        dto.setPanchayatId(user.getPanchayatId());
        dto.setVillageId(user.getVillageId());
        dto.setWardId(user.getWardId());

        LocationDTO location;
        try {
            location = masterFeignClient.getFullLocation(user.getWardId());
        } catch (Exception e) {
            location = new LocationDTO();
            location.setStateName("N/A");
            location.setDistrictName("N/A");
            location.setPanchayatName("N/A");
            location.setVillageName("N/A");
            location.setWardName("N/A");
        }

        dto.setStateName(location.getStateName());
        dto.setDistrictName(location.getDistrictName());
        dto.setPanchayatName(location.getPanchayatName());
        dto.setVillageName(location.getVillageName());
        dto.setWardName(location.getWardName());
        dto.setLatitude(user.getCurrentLatitude());
        dto.setLongitude(user.getCurrentLongitude());
        dto.setCreatedBy(user.getCreatedBy());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());

        return dto;
    }

    @Override
    public LoginResponseDTO login(LoginRequestDTO dto) {
        User user = userRepository
                .findByEmail(dto.getPhoneOrEmail())
                .orElseGet(() -> userRepository
                        .findByPhone(dto.getPhoneOrEmail())
                        .orElseThrow(() -> new RuntimeException("User not found")));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!user.isActive()) {
            throw new RuntimeException("User is inactive");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getRole().name());
        auditLogService.log(
                user.getId(),
                "AUTH",
                "LOGIN_SUCCESS",
                "USER",
                user.getId(),
                null,
                summarizeUser(user),
                "Successful login");
        return new LoginResponseDTO(token, user.getRole().name(), user.getId());
    }

    @Override
    public User getOfficerByWardId(Long wardId) {
        return userRepository.findByWardIdAndRole(wardId, Role.STAFF)
                .orElseThrow(() -> new RuntimeException("Officer not found"));
    }

    @Override
    public WardDTO getWardByUserId(Long id) {
        User user = getRequiredUser(id);
        WardDTO ward = new WardDTO();
        ward.setUserid(id);
        ward.setWardid(user.getWardId());
        return ward;
    }

    private UserResponseDTO createUser(RegisterRequestDTO dto, Role role, Long creatorId) {
        ensureCreationLocationAllowed(dto, role, creatorId);

        if (userRepository.existsByPhone(dto.getPhone())) {
            throw new RuntimeException("Phone already exists");
        }

        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPhone(dto.getPhone());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setStateId(dto.getStateId());
        user.setDistrictId(dto.getDistrictId());
        user.setPanchayatId(dto.getPanchayatId());
        user.setVillageId(requiresWardScopedLocation(role) ? dto.getVillageId() : null);
        user.setWardId(requiresWardScopedLocation(role) ? dto.getWardId() : null);
        user.setCurrentLatitude(dto.getLatitude());
        user.setCurrentLongitude(dto.getLongitude());
        user.setRole(role);
        user.setCreatedBy(creatorId);
        user.setActive(true);

        userRepository.save(user);
        return mapToDTO(user);
    }

    private void ensureCreationLocationAllowed(RegisterRequestDTO dto, Role targetRole, Long creatorId) {
        if (creatorId == null) {
            return;
        }

        User requester = getRequiredUser(creatorId);
        if (requester.getRole() != Role.PANCHAYAT_ADMIN && requester.getRole() != Role.MANAGER) {
            return;
        }

        if (requester.getPanchayatId() == null) {
            throw new RuntimeException("Requester does not have a mapped panchayat");
        }

        if (dto.getPanchayatId() != null && !requester.getPanchayatId().equals(dto.getPanchayatId())) {
            throw new RuntimeException("You can create users only inside your panchayat");
        }

        if (!requiresWardScopedLocation(targetRole)) {
            return;
        }

        if (dto.getWardId() == null) {
            throw new RuntimeException("Ward is required for ward-scoped creation");
        }

        LocationDTO wardLocation = masterFeignClient.getFullLocation(dto.getWardId());
        if (wardLocation.getPanchayatId() == null || !requester.getPanchayatId().equals(wardLocation.getPanchayatId())) {
            throw new RuntimeException("Selected ward does not belong to your panchayat");
        }
    }

    private boolean requiresWardScopedLocation(Role role) {
        return role != Role.PANCHAYAT_ADMIN && role != Role.MANAGER;
    }

    private void ensureCanCreate(Long requesterId, Role targetRole) {
        User requester = getRequiredUser(requesterId);
        if (!requester.getRole().canCreate(targetRole)) {
            throw new RuntimeException(
                    "Role " + requester.getRole().name() + " cannot create " + targetRole.name());
        }
    }

    private void ensureUserDeletionAllowed(Long requesterId, User targetUser) {
        User requester = getRequiredUser(requesterId);
        if (requester.getId().equals(targetUser.getId())) {
            return;
        }

        if (!requester.getRole().canCreate(targetUser.getRole())) {
            throw new RuntimeException(
                    "Role " + requester.getRole().name() + " cannot delete " + targetUser.getRole().name());
        }
    }

    private User getRequiredUser(Long userId) {
        @SuppressWarnings("null")
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user;
    }

    private Role parseRole(String roleValue) {
        try {
            return Role.valueOf(roleValue.trim().toUpperCase());
        } catch (Exception e) {
            throw new RuntimeException("Invalid role: " + roleValue);
        }
    }

    private String summarizeUser(User user) {
        return "id=" + user.getId()
                + ", username=" + user.getUsername()
                + ", email=" + user.getEmail()
                + ", phone=" + user.getPhone()
                + ", role=" + user.getRole().name()
                + ", wardId=" + user.getWardId()
                + ", createdBy=" + user.getCreatedBy()
                + ", active=" + user.isActive();
    }

    private String summarizeUser(UserResponseDTO user) {
        return "id=" + user.getId()
                + ", name=" + user.getName()
                + ", email=" + user.getEmail()
                + ", phone=" + user.getPhone()
                + ", role=" + user.getRole()
                + ", wardId=" + user.getWardId()
                + ", createdBy=" + user.getCreatedBy();
    }
}

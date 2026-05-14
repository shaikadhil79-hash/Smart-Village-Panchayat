package com.ep.EPauth_server.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ep.EPauth_server.entity.Role;
import com.ep.EPauth_server.entity.User;


	@Repository
	public interface UserRepo extends JpaRepository<User, Long> {

	    Optional<User> findByPhone(String phone);

	    Optional<User> findByEmail(String email);

	    Optional<User> findByPhoneOrEmail(String phone, String email);

	    boolean existsByPhone(String phone);

	    boolean existsByEmail(String email);

		User findByUsername(String username);
		
		Optional<User> findByWardIdAndRole(Long wardId, Role role);	
	}



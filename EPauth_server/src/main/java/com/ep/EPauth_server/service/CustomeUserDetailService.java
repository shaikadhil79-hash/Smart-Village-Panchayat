package com.ep.EPauth_server.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ep.EPauth_server.entity.User;
import com.ep.EPauth_server.repo.UserRepo;

@Service
public class CustomeUserDetailService implements UserDetailsService{

	@Autowired
	UserRepo repo;
	
	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		User user = repo.findByUsername(username);
		
		if(user == null) {
			throw new UsernameNotFoundException("user not found");
		}
		
		return org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPassword()) // BCrypt hash
                .roles(user.getRole().name())
                .build();
	}
	public UserDetails loadUserByUserId(Long userId) {

	    Long id = userId == null ? 0L : userId;
	    User user = repo.findById(id)
	            .orElseThrow(() -> new RuntimeException("User not found"));

	    return new org.springframework.security.core.userdetails.User(
	            user.getEmail(), // or phone
	            user.getPassword(),
	            List.of(new SimpleGrantedAuthority(user.getRole().name()))
	    );
	}
	
	

}
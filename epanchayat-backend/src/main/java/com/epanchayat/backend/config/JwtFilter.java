package com.epanchayat.backend.config;


import java.io.IOException;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.lang.NonNull;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import com.epanchayat.backend.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

	    private final JwtUtil jwtUtil;

	    public JwtFilter(JwtUtil jwtUtil) {
	        this.jwtUtil = jwtUtil;
	    }

	    @Override
	    protected void doFilterInternal(@NonNull HttpServletRequest request,
	                                    @NonNull HttpServletResponse response,
	                                    @NonNull FilterChain filterChain)
	            throws ServletException, IOException {

	        String authHeader = request.getHeader("Authorization");

	        if (authHeader != null
	                && authHeader.startsWith("Bearer ")
	                && SecurityContextHolder.getContext().getAuthentication() == null) {

	            String token = authHeader.substring(7);

	            if (jwtUtil.isTokenValid(token)) {

	                String username = jwtUtil.extractUserId(token);
	                String role = jwtUtil.extractRole(token);
	                Collection<? extends GrantedAuthority> authorities = buildAuthorities(role);

	                UsernamePasswordAuthenticationToken authentication =
	                        new UsernamePasswordAuthenticationToken(
	                                username, null, authorities);

	                SecurityContextHolder.getContext().setAuthentication(authentication);
	            }
	        }

	        filterChain.doFilter(request, response);
	    }

	    private Collection<? extends GrantedAuthority> buildAuthorities(String role) {
	        if (!StringUtils.hasText(role)) {
	            return Collections.emptyList();
	        }

	        String normalizedRole = role.startsWith("ROLE_") ? role : "ROLE_" + role.toUpperCase();
	        return List.of(new SimpleGrantedAuthority(normalizedRole));
	    }
	}

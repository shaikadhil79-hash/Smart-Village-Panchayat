package com.panchayat.smartvillage.config;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.panchayat.smartvillage.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
	public class JwtFilter extends OncePerRequestFilter {

	    @Autowired
	    private JwtUtil jwtUtil;

	    @Override
	    protected void doFilterInternal(
	            @NonNull HttpServletRequest request,
	            @NonNull HttpServletResponse response,
	            @NonNull FilterChain filterChain
	    ) throws ServletException, IOException {

	        String authHeader = request.getHeader("Authorization");
	        System.out.println("Authorization Header: " + request.getHeader("Authorization"));

	        if (authHeader != null && authHeader.startsWith("Bearer ")) {

	            String token = authHeader.substring(7);

	            if (jwtUtil.isTokenValid(token)) {

	                String username = jwtUtil.extractUserId(token);
	                String role = jwtUtil.extractRole(token);
	                List<SimpleGrantedAuthority> authorities = new ArrayList<>();
	                if (role != null && !role.isBlank()) {
	                    authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
	                    request.setAttribute("role", role);
	                }
	                request.setAttribute("userId", username);

	                UsernamePasswordAuthenticationToken authentication =
	                        new UsernamePasswordAuthenticationToken(
	                                username, null, authorities);

	                SecurityContextHolder.getContext().setAuthentication(authentication);
	            }
	        }

	        filterChain.doFilter(request, response);
	    }
}

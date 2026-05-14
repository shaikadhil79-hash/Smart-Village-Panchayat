package com.EP.MasterData_Service.config;

import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.EP.MasterData_Service.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
	public class JwtFilter extends OncePerRequestFilter {

	    @Autowired
	    private JwtUtil jwtUtil;

        @Override
        protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
            String path = request.getRequestURI();
            return path.startsWith("/ai/");
        }

	    @Override
	    protected void doFilterInternal(
	            @NonNull HttpServletRequest request,
	            @NonNull HttpServletResponse response,
	            @NonNull FilterChain filterChain
	    ) throws ServletException, java.io.IOException {

	        String authHeader = request.getHeader("Authorization");
	        System.out.println("Authorization Header: " + request.getHeader("Authorization"));

	        if (authHeader != null && authHeader.startsWith("Bearer ")) {

	            String token = authHeader.substring(7);

	            if (jwtUtil.isTokenValid(token)) {

	                String username = jwtUtil.extractUserId(token);

	                UsernamePasswordAuthenticationToken authentication =
	                        new UsernamePasswordAuthenticationToken(
	                                username, null, new ArrayList<>());

	                SecurityContextHolder.getContext().setAuthentication(authentication);
	            }
	        }

	        filterChain.doFilter(request, response);
	    }
	}

package com.ep.EPauth_server.config;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.ep.EPauth_server.service.CustomeUserDetailService;
import com.ep.EPauth_server.util.JwtUtil;

//import com.demo.auth_server.serviceimp.CustomeUserDetailService;
//import com.demo.auth_server.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
@Component
public class JwtFilter extends OncePerRequestFilter {
	private JwtUtil jwtUtil;
	private CustomeUserDetailService userService;

	// ✅ Constructor injection
	public JwtFilter(JwtUtil jwtUtil, CustomeUserDetailService userService) {
		this.jwtUtil = jwtUtil;
		this.userService = userService;
	}

	@Override
	protected void doFilterInternal(@org.springframework.lang.NonNull HttpServletRequest request, @org.springframework.lang.NonNull HttpServletResponse response, @org.springframework.lang.NonNull FilterChain filterChain)
	        throws ServletException, IOException {

	    final String authHeader = request.getHeader("Authorization");
	    final String jwt;
	    final String userId;

	    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
	        filterChain.doFilter(request, response);
	        return;
	    }

	    jwt = authHeader.substring(7);

	    // 🔥 Extract userId instead of username
	    userId = jwtUtil.extractUserId(jwt);

	    if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {

	        // 🔥 Load user using userId
	        UserDetails userDetails = userService.loadUserByUserId(Long.parseLong(userId));

	        if (jwtUtil.isTokenValid(jwt)) {
	            UsernamePasswordAuthenticationToken authToken =
	                    new UsernamePasswordAuthenticationToken(
	                            userDetails,
	                            null,
	                            userDetails.getAuthorities()
	                    );

	            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

	            SecurityContextHolder.getContext().setAuthentication(authToken);
	        }
	    }

	    filterChain.doFilter(request, response);
	}
}
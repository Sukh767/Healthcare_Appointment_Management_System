package org.healthcare.security.jwt;

import org.healthcare.security.services.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

import java.io.IOException;

@Component
public class AuthTokenFilter extends OncePerRequestFilter {
    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    private static final Logger logger = LoggerFactory.getLogger(AuthTokenFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Skip filter for auth endpoints
        if (request.getServletPath().startsWith("/api/auth")) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String jwt = parseJwt(request);
            System.out.println("JWT Token found: " + (jwt != null));
            System.out.println("Request URI: " + request.getRequestURI());

            if (jwt != null) {
                System.out.println("JWT Token: " + jwt.substring(0, Math.min(20, jwt.length())) + "...");
                boolean isValid = jwtUtils.validateJwtToken(jwt);
                System.out.println("JWT Valid: " + isValid);

                if (isValid) {
                    String username = jwtUtils.getUserNameFromJwtToken(jwt);
                    System.out.println("Username from token: " + username);

                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("Authentication set in context");
                }
            } else {
                System.out.println("No JWT token found in request");
                // Log cookies
                if (request.getCookies() != null) {
                    for (Cookie cookie : request.getCookies()) {
                        System.out.println("Cookie: " + cookie.getName() + " = " + cookie.getValue());
                    }
                }
            }
        } catch (Exception e) {
            logger.error("Cannot set user authentication: {}", e);
            System.out.println("Authentication error: " + e.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Extracts JWT from the request, checking the Authorization header first,
     * then falling back to the 'token' cookie.
     */
    private String parseJwt(HttpServletRequest request) {
        // 1. Try to get the token from the Authorization header
        String headerAuth = request.getHeader("Authorization");
        if (headerAuth != null && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7);
        }

        // 2. If not in header, try to get it from the cookie
        Cookie cookie = WebUtils.getCookie(request, "token");
        if (cookie != null) {
            return cookie.getValue();
        }

        return null;
    }
}
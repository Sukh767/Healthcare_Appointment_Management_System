package org.healthcare.service.impl;

import lombok.RequiredArgsConstructor;
import org.healthcare.security.jwt.JwtUtils;
import org.healthcare.service.CookieService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CookieServiceImpl implements CookieService {

    @Autowired
    private JwtUtils jwtUtils;

    @Value("${security.cookie.secure:false}")
    private boolean cookieSecure;

    @Value("security.cookie.samesite:lax")
    private String sameSite;

    /**
     * Creates a single, long-lived HttpOnly cookie for the authentication token.
     * This cookie MUST use SameSite="None" to be sent on cross-origin POST requests.
     */
    @Override
    public ResponseCookie createTokenCookie(String token) {
        // We use the longer refresh expiration time to give the user a longer session
        long maxAgeInSeconds = jwtUtils.getJwtRefreshExpirationMs() / 1000;

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from("token", token)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(maxAgeInSeconds);

        // Handle SameSite for different environments
        if ("None".equalsIgnoreCase(sameSite)) {
            cookieBuilder.sameSite("None");
        } else if ("Strict".equalsIgnoreCase(sameSite)) {
            cookieBuilder.sameSite("Strict");
        } else {
            cookieBuilder.sameSite("Lax");
        }

        return cookieBuilder.build();
    }

    /**
     * Creates an expired cookie to clear the "token" cookie on logout.
     */
    @Override
    public ResponseCookie createExpiredTokenCookie() {
        return ResponseCookie.from("token", "")
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(0) // Expire immediately
                .sameSite("Lax")
                .build();
    }
}
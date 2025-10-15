package org.healthcare.service;

import org.springframework.http.ResponseCookie;

public interface CookieService {
    ResponseCookie createTokenCookie(String token);
    ResponseCookie createExpiredTokenCookie();
}
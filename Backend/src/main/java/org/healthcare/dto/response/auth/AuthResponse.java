package org.healthcare.dto.response.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.healthcare.dto.response.user.UserInfoResponse;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private UserInfoResponse user;
    private String token;
    private String refreshToken;
}

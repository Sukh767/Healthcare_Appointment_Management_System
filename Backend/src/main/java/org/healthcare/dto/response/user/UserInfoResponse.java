package org.healthcare.dto.response.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.healthcare.enums.Role;
import org.healthcare.entity.User;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserInfoResponse {
    private Long id;
    private String email;
    private Role role;

    public static UserInfoResponse fromUser(User user) {
        return new UserInfoResponse(user.getId(), user.getEmail(), user.getRole());
    }
}

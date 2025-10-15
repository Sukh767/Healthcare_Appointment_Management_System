package org.healthcare.dto.request.profile;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.healthcare.entity.Patient;
import org.healthcare.enums.Gender;

import java.time.LocalDate;

@Data
public class RegisterPatientRequest {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters long")
    private String password;

    @NotBlank
    private String name;

    @NotNull
    private int age;

    @NotBlank
    private String bloodGroup;

    @NotNull
    private long phoneNumber;

    @NotBlank
    private String address;

    @NotNull
    private Gender gender;
}

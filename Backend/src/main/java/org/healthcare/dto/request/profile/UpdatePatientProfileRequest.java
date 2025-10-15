package org.healthcare.dto.request.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.healthcare.entity.Patient;
import org.healthcare.enums.Gender;

@Data
public class UpdatePatientProfileRequest {
    @NotBlank(message = "Name cannot be blank")
    private String name;

    private int age;

    @NotBlank(message = "Blood group cannot be blank")
    private String bloodGroup;

    private long phoneNumber;

    @NotBlank(message = "Address cannot be blank")
    private String address;

    @NotNull(message = "Gender is required")
    private Gender gender;
}

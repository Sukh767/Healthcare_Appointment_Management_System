package org.healthcare.dto.response.profile;

import lombok.Builder;
import lombok.Data;
import org.healthcare.entity.Patient;
import org.healthcare.enums.Gender;

@Data
@Builder
public class PatientForDoctorResponse {
    private Long patientId;
    private String name;
    private int age;
    private Gender gender;

    public static PatientForDoctorResponse fromEntity(Patient patient) {
        return PatientForDoctorResponse.builder()
                .patientId(patient.getId())
                .name(patient.getName())
                .age(patient.getAge())
                .gender(patient.getGender())
                .build();
    }
}

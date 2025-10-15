package org.healthcare.dto.response.profile;

import lombok.Builder;
import lombok.Data;
import org.healthcare.dto.response.availability.AvailabilityResponse;
import org.healthcare.entity.Doctor;
import java.util.List;

@Data
@Builder
public class DoctorPublicProfileResponse {
    private Long id;
    private String name;
    private String specialization;
    private int exp;
    private String qualification;
    private float rating;
    private List<AvailabilityResponse> availability;

    public static DoctorPublicProfileResponse fromEntity(Doctor doctor, List<AvailabilityResponse> availability) {
        return DoctorPublicProfileResponse.builder()
                .id(doctor.getId())
                .name(doctor.getName())
                .specialization(doctor.getSpecialization())
                .exp(doctor.getExp())
                .qualification(doctor.getQualification())
                .rating(doctor.getRating())
                .availability(availability)
                .build();
    }
}

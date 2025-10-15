package org.healthcare.dto.response.availability;

import lombok.Builder;
import lombok.Data;
import org.healthcare.enums.SlotStatus;
import java.time.LocalDate;

@Data
@Builder
public class AvailabilityResponse {
    private Long availabilityId;
    private Long doctorId;
    private LocalDate date;
    private String timeSlot;
    private SlotStatus status; // 🔥 FIX: Use SlotStatus enum

    public static AvailabilityResponse fromEntity(org.healthcare.entity.DoctorAvailability entity) {
        return AvailabilityResponse.builder()
                .availabilityId(entity.getAvailabilityId())
                .doctorId(entity.getDoctor().getId())
                .date(entity.getDate())
                .timeSlot(entity.getTimeSlot())
                .status(entity.getStatus())
                .build();
    }
}
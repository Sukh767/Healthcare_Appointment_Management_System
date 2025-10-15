package org.healthcare.dto.request.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class BookAppointmentRequest {
//    @NotNull(message = "Doctor ID is required")
//    private Long doctorId;
//
//    @NotNull(message = "Date is required")
//    @FutureOrPresent(message = "Appointment date cannot be in the past")
//    private LocalDate date;
//
//    @NotBlank(message = "Time slot is required")
//    private String timeSlot;

    @NotBlank(message = "Reason for visit is required")
    private String reason;

    @NotNull(message = "Availability ID is required.")
    private Long availabilityId;
}

package org.healthcare.dto.request.availability;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * DTO for a doctor to generate their master schedule for a single day.
 */
@Data
public class GenerateScheduleRequest {

    @NotNull(message = "Date is required.")
    private LocalDate date;

    @NotNull(message = "Start time is required.")
    private LocalTime startTime;

    @NotNull(message = "End time is required.")
    private LocalTime endTime;
}
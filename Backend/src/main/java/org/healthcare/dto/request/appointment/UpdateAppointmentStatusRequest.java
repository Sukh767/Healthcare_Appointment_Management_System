package org.healthcare.dto.request.appointment;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.healthcare.enums.AppointmentStatus;

@Data
public class UpdateAppointmentStatusRequest {
    @NotNull
    private AppointmentStatus status;
}

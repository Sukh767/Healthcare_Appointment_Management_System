package org.healthcare.dto.request.appointment;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateAppointmentRequest {
    @NotBlank(message = "Reason cannot be blank")
    private String reason;
}

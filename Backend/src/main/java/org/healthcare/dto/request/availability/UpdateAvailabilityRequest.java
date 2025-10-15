package org.healthcare.dto.request.availability;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateAvailabilityRequest {
    @NotNull(message = "Availability status is required")
    private Boolean isAvailable;
}

package org.healthcare.dto.request.consultation;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.healthcare.entity.Consultation;
import org.healthcare.enums.ConsultationStatus;

@Data
public class CreateConsultationRequest {
    @NotBlank(message = "Symptoms are required")
    private String symptoms;

    private String bloodPressure;
    private int height;
    private int weight;

    @NotBlank(message = "Description/Diagnosis is required")
    private String description;

    private String notes;

    @NotNull(message = "Status is required")
    private ConsultationStatus status;
}

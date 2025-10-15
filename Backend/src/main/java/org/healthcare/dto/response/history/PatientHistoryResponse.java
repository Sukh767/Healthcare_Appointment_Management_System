package org.healthcare.dto.response.history;

import lombok.Builder;
import lombok.Data;
import org.healthcare.dto.response.profile.PatientProfileResponse;
import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.response.consultation.ConsultationResponse;
import java.util.List;

@Data
@Builder
public class PatientHistoryResponse {
    private PatientProfileResponse patientProfile;
    private List<AppointmentResponseDTO> appointments;
    private List<ConsultationResponse> consultations;

    public static PatientHistoryResponse from(org.healthcare.entity.Patient patient,
                                           List<AppointmentResponseDTO> appointments,
                                           List<ConsultationResponse> consultations) {
        return PatientHistoryResponse.builder()
                .patientProfile(PatientProfileResponse.fromEntity(patient))
                .appointments(appointments)
                .consultations(consultations)
                .build();
    }
}

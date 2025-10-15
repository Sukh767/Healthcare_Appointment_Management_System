package org.healthcare.service;

import org.healthcare.dto.response.consultation.ConsultationResponse;
import org.healthcare.dto.request.consultation.CreateConsultationRequest;
import org.healthcare.entity.User;


import java.util.List;

public interface ConsultationService {
    ConsultationResponse createConsultation(Long appointmentId, User doctorUser, CreateConsultationRequest consultationDto);
    ConsultationResponse getConsultationForAppointment(Long appointmentId, User currentUser);
    List<ConsultationResponse> getAllConsultationsForPatient(User patientUser);
}
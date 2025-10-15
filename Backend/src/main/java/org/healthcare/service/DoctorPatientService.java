package org.healthcare.service;

import org.healthcare.dto.response.profile.PatientForDoctorResponse;
import org.healthcare.dto.response.history.PatientHistoryResponse;
import org.healthcare.entity.User;
import java.util.List;

public interface DoctorPatientService {
    List<PatientForDoctorResponse> getAssociatedPatients(User doctorUser);
    PatientHistoryResponse getPatientHistory(User doctorUser, Long patientId);
    List<PatientForDoctorResponse> searchPatients(User doctorUser, String name, String email);
}
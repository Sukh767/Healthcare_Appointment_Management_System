package org.healthcare.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.profile.PatientForDoctorResponse;
import org.healthcare.dto.response.history.PatientHistoryResponse;
import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.response.consultation.ConsultationResponse;
import org.healthcare.entity.Doctor;
import org.healthcare.entity.User;
import org.healthcare.entity.Appointment;
import org.healthcare.entity.Consultation;
import org.healthcare.entity.Patient;
import org.healthcare.repository.DoctorRepository;
import org.healthcare.repository.PatientRepository;
import org.healthcare.repository.AppointmentRepository;
import org.healthcare.repository.ConsultationRepository;
import org.healthcare.service.DoctorPatientService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorPatientServiceImpl implements DoctorPatientService {

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    @Override
    public List<PatientForDoctorResponse> getAssociatedPatients(User doctorUser) {
        Doctor doctor = findDoctorByUser(doctorUser);

        // --- FIX: Use the new, efficient query instead of the slow stream ---
        return appointmentRepository.findDistinctPatientsByDoctor(doctor).stream()
                .map(PatientForDoctorResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public PatientHistoryResponse getPatientHistory(User doctorUser, Long patientId) {
        Doctor doctor = findDoctorByUser(doctorUser);
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found with ID: " + patientId));

        // Security Check: Verify this patient has had an appointment with this doctor
        List<Appointment> appointments = appointmentRepository.findByDoctorAndPatientOrderByDateDesc(doctor, patient);
        if (appointments.isEmpty()) {
            throw new AccessDeniedException("You do not have permission to view this patient's history.");
        }

        // Fetch all consultations for the patient
        List<Consultation> consultations = consultationRepository.findByPatientOrderByDateDesc(patient);

        // Convert to DTOs
        List<AppointmentResponseDTO> appointmentDtos = appointments.stream().map(AppointmentResponseDTO::fromEntity).collect(Collectors.toList());
        List<ConsultationResponse> consultationDtos = consultations.stream().map(ConsultationResponse::fromEntity).collect(Collectors.toList());

        return PatientHistoryResponse.from(patient, appointmentDtos, consultationDtos);
    }

    // Implement patient search functionality
    @Override
    public List<PatientForDoctorResponse> searchPatients(User doctorUser, String name, String email) {
        Doctor doctor = findDoctorByUser(doctorUser);
        log.info("Searching patients for doctor: {}, name: {}, email: {}", doctor.getName(), name, email);

        List<Patient> patients;

        if (name != null && email != null) {
            // Search by both name and email
            patients = appointmentRepository.findDistinctPatientsByDoctorAndNameContainingAndEmailContaining(doctor, name, email);
            log.info("Found {} patients by name '{}' and email '{}'", patients.size(), name, email);
        } else if (name != null) {
            // Search by name only
            patients = appointmentRepository.findDistinctPatientsByDoctorAndNameContaining(doctor, name);
            log.info("Found {} patients by name '{}'", patients.size(), name);
        } else if (email != null) {
            // Search by email only
            patients = appointmentRepository.findDistinctPatientsByDoctorAndEmailContaining(doctor, email);
            log.info("Found {} patients by email '{}'", patients.size(), email);
        } else {
            // No search criteria, return all associated patients
            patients = appointmentRepository.findDistinctPatientsByDoctor(doctor);
            log.info("No search criteria provided, returning all {} associated patients", patients.size());
        }

        return patients.stream()
                .map(PatientForDoctorResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private Doctor findDoctorByUser(User user) {
        return doctorRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for the current user."));
    }
}
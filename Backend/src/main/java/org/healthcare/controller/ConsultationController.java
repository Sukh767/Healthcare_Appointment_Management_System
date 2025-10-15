package org.healthcare.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.consultation.ConsultationResponse;
import org.healthcare.dto.request.consultation.CreateConsultationRequest;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.ConsultationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/consultations")
@RequiredArgsConstructor
@Slf4j
public class ConsultationController {

    private final ConsultationService consultationService;
    private final UserRepository userRepository;

    @PostMapping("/{appointmentId}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> createConsultation(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreateConsultationRequest consultationDto) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Creating consultation for appointment ID: {}, Doctor: {}", appointmentId, username);

            //Fetch User entity manually
            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            ConsultationResponse createdConsultation = consultationService.createConsultation(appointmentId, doctorUser, consultationDto);
            return new ResponseEntity<>(ApiResponse.success(createdConsultation), HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            log.error("Error creating consultation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error creating consultation: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to create consultation"));
        }
    }

    @GetMapping("/appointment/{appointmentId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getConsultationForAppointment(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting consultation for appointment ID: {}, User: {}", appointmentId, username);

            //Fetch User entity manually
            User currentUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            ConsultationResponse consultation = consultationService.getConsultationForAppointment(appointmentId, currentUser);
            return ResponseEntity.ok(ApiResponse.success(consultation));
        } catch (IllegalArgumentException e) {
            log.error("Error getting consultation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting consultation: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get consultation"));
        }
    }

    // Add endpoint to get all consultations for a doctor
    @GetMapping("/doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getDoctorConsultations(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting consultations for doctor: {}", username);

            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            // add this method to your ConsultationService -- Later impl
            // List<ConsultationResponse> consultations = consultationService.getConsultationsForDoctor(doctorUser);
            // return ResponseEntity.ok(ApiResponse.success(consultations));

            return ResponseEntity.ok(ApiResponse.success("Doctor consultations endpoint - implement service method"));
        } catch (Exception e) {
            log.error("Error getting doctor consultations: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get doctor consultations"));
        }
    }

    // Add endpoint to get all consultations for a patient
    @GetMapping("/patient")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getPatientConsultations(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting consultations for patient: {}", username);

            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            // add this method to your ConsultationService
            // List<ConsultationResponse> consultations = consultationService.getConsultationsForPatient(patientUser);
            // return ResponseEntity.ok(ApiResponse.success(consultations));

            return ResponseEntity.ok(ApiResponse.success("Patient consultations endpoint - implement service method"));
        } catch (Exception e) {
            log.error("Error getting patient consultations: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get patient consultations"));
        }
    }
}
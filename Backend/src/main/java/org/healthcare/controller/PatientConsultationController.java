package org.healthcare.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.consultation.ConsultationResponse;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.ConsultationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-consultations")
@RequiredArgsConstructor
@Slf4j
public class PatientConsultationController {

    private final ConsultationService consultationService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getAllMyConsultations(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting all consultations for patient: {}", username);

            //Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<ConsultationResponse> consultations = consultationService.getAllConsultationsForPatient(patientUser);
            log.info("Found {} consultations for patient: {}", consultations.size(), username);

            return ResponseEntity.ok(ApiResponse.success(consultations));
        } catch (IllegalArgumentException e) {
            log.error("Error getting patient consultations: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting patient consultations: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get consultations"));
        }
    }

    // OPTIONAL: Add endpoint to get consultation by ID with patient ownership check
    @GetMapping("/{consultationId}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getConsultationById(
            @PathVariable Long consultationId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting consultation ID: {} for patient: {}", consultationId, username);

            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            // need to add this method to ConsultationService
            // ConsultationResponse consultation = consultationService.getConsultationForPatient(consultationId, patientUser);
            // return ResponseEntity.ok(ApiResponse.success(consultation));

            return ResponseEntity.ok(ApiResponse.success("Consultation details endpoint - implement service method"));
        } catch (Exception e) {
            log.error("Error getting consultation by ID: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get consultation"));
        }
    }
}
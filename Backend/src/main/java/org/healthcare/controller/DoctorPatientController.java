package org.healthcare.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.profile.PatientForDoctorResponse;
import org.healthcare.dto.response.history.PatientHistoryResponse;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.DoctorPatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctor-panel")
@RequiredArgsConstructor
@Slf4j
public class DoctorPatientController {

    private final DoctorPatientService doctorPatientService;
    private final UserRepository userRepository;

    @GetMapping("/patients")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getMyPatients(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting associated patients for doctor: {}", username);

            // Fetch User entity manually
            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<PatientForDoctorResponse> patients = doctorPatientService.getAssociatedPatients(doctorUser);
            log.info("Found {} associated patients for doctor: {}", patients.size(), username);

            return ResponseEntity.ok(ApiResponse.success(patients));
        } catch (IllegalArgumentException e) {
            log.error("Error getting associated patients: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting associated patients: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get associated patients"));
        }
    }

    @GetMapping("/patients/{patientId}/history")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getPatientHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long patientId) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting patient history for patient ID: {}, requested by doctor: {}", patientId, username);

            // Fetch User entity manually
            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            PatientHistoryResponse history = doctorPatientService.getPatientHistory(doctorUser, patientId);
            log.info("Retrieved patient history for patient ID: {}", patientId);

            return ResponseEntity.ok(ApiResponse.success(history));
        } catch (IllegalArgumentException e) {
            log.error("Error getting patient history: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting patient history: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get patient history"));
        }
    }

    // Search patient functionality
    @GetMapping("/patients/search")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> searchPatients(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String email) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Searching patients - Name: {}, Email: {}, requested by doctor: {}", name, email, username);

            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            //Now calling the actual service method
            List<PatientForDoctorResponse> patients = doctorPatientService.searchPatients(doctorUser, name, email);
            log.info("Found {} patients matching search criteria", patients.size());

            return ResponseEntity.ok(ApiResponse.success(patients));
        } catch (Exception e) {
            log.error("Error searching patients: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to search patients"));
        }
    }
}
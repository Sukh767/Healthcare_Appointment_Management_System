package org.healthcare.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.request.appointment.UpdateAppointmentRequest;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-appointments")
@RequiredArgsConstructor
@Slf4j
public class PatientAppointmentController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;

    /*  Manually define constructor - as we're using lombok no need these.
    *   @Autowired
        public PatientAppointmentController(AppointmentService appointmentService, UserRepository userRepository) {
            this.appointmentService = appointmentService;
            this.userRepository = userRepository;
        }
    * */

    @GetMapping("/upcoming")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getUpcomingAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting upcoming appointments for patient: {}", username);

            //Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<AppointmentResponseDTO> appointments = appointmentService.getUpcomingAppointmentsForPatient(patientUser);
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (IllegalArgumentException e) {
            log.error("Error getting upcoming appointments: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting upcoming appointments: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get upcoming appointments"));
        }
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getAppointmentHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting appointment history for patient: {}", username);

            // Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<AppointmentResponseDTO> appointments = appointmentService.getAppointmentHistoryForPatient(patientUser);
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (IllegalArgumentException e) {
            log.error("Error getting appointment history: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting appointment history: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get appointment history"));
        }
    }

    @PatchMapping("/{appointmentId}/reason")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateAppointmentReason(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateAppointmentRequest updateDto) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Updating appointment reason for patient: {}, Appointment ID: {}", username, appointmentId);

            // Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            AppointmentResponseDTO updatedAppointment = appointmentService.updateAppointmentReason(appointmentId, patientUser, updateDto.getReason());
            return ResponseEntity.ok(ApiResponse.success(updatedAppointment));
        } catch (IllegalArgumentException e) {
            log.error("Error updating appointment reason: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error updating appointment reason: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to update appointment reason"));
        }
    }

    @PatchMapping("/{appointmentId}/cancel")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> cancelAppointment(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Cancelling appointment for patient: {}, Appointment ID: {}", username, appointmentId);

            // Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            AppointmentResponseDTO cancelledAppointment = appointmentService.cancelAppointmentByPatient(appointmentId, patientUser);
            return ResponseEntity.ok(ApiResponse.success(cancelledAppointment));
        } catch (IllegalArgumentException e) {
            log.error("Error cancelling appointment: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error cancelling appointment: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to cancel appointment"));
        }
    }
}
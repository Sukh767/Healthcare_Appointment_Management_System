package org.healthcare.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.request.appointment.BookAppointmentRequest;
import org.healthcare.dto.request.appointment.UpdateAppointmentStatusRequest;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.AppointmentService;
import org.healthcare.service.impl.DoctorServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private static final Logger log = LoggerFactory.getLogger(AppointmentController.class);

    //CONSTRUCTOR INJECTION
    private final AppointmentService appointmentService;
    private final UserRepository userRepository;

    @PostMapping("/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> bookAppointment(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BookAppointmentRequest bookingDetails) {
        try {
            System.out.println("User Details: Patient-Controller : " + userDetails);
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Booking appointment for patient: {}", username);

            // Fetch User entity manually
            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            AppointmentResponseDTO appointment = appointmentService.bookAppointment(patientUser, bookingDetails);
            return new ResponseEntity<>(ApiResponse.success(appointment), HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to book appointment"));
        }
    }

    @GetMapping("/doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getDoctorAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting appointments for doctor: {}", username);

            // Fetch User entity manually
            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<AppointmentResponseDTO> appointments = appointmentService.getAppointmentsForDoctor(doctorUser);
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get appointments"));
        }
    }

    @PatchMapping("/{appointmentId}/status")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateAppointmentStatusRequest statusDto) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Updating appointment status for doctor: {}", username);

            // Fetch User entity manually
            User doctorUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            AppointmentResponseDTO updatedAppointment = appointmentService.updateAppointmentStatus(appointmentId, doctorUser, statusDto.getStatus());
            return ResponseEntity.ok(ApiResponse.success(updatedAppointment));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to update appointment status"));
        }
    }

    // Get appointments for patient
    @GetMapping("/patient")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getPatientAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting appointments for patient: {}", username);

            User patientUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            List<AppointmentResponseDTO> appointments = appointmentService.getAppointmentsForPatient(patientUser);
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get patient appointments"));
        }
    }
}
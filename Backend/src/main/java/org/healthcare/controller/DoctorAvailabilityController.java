package org.healthcare.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.request.availability.GenerateScheduleRequest;
import org.healthcare.dto.request.availability.MarkBreakRequest;
import org.healthcare.dto.response.availability.AvailabilityResponse;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.response.ApiResponse;
import org.healthcare.service.DoctorAvailabilityService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctors/availability")
@RequiredArgsConstructor
@Slf4j
public class DoctorAvailabilityController {

    private final DoctorAvailabilityService availabilityService;
    private final UserRepository userRepository;

    @PostMapping("/generate-schedule")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> generateSchedule(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody GenerateScheduleRequest request) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            availabilityService.generateMasterSchedule(currentUser, request);
            return ResponseEntity.ok(ApiResponse.success("Schedule generated successfully for " + request.getDate()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to generate schedule"));
        }
    }

    @PutMapping("/mark-break")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> markBreak(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody MarkBreakRequest request) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            availabilityService.markSlotsAsUnavailable(currentUser, request);
            return ResponseEntity.ok(ApiResponse.success("Break time marked successfully."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to mark break"));
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getAllAvailability(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            List<AvailabilityResponse> response = availabilityService.getAllAvailability(currentUser);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get availability"));
        }
    }

    @GetMapping("/date/{date}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getAvailabilityForDate(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            List<AvailabilityResponse> response = availabilityService.getAvailabilityForDate(currentUser, date);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get availability for date"));
        }
    }

    @DeleteMapping("/clear/{date}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> clearAvailabilityForDate(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            availabilityService.clearAvailabilityForDate(currentUser, date);
            return ResponseEntity.ok(ApiResponse.success("Availability cleared for " + date));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to clear availability"));
        }
    }


    // Mark specific slot as unavailable
    @PatchMapping("/{availabilityId}/unavailable")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> markSlotAsUnavailable(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long availabilityId) {
        try {
            log.info("MARK SLOT UNAVAILABLE ENDPOINT CALLED");
            log.info("Path Variable availabilityId: {}", availabilityId);

            if (userDetails == null) {
                log.error(" UserDetails is null");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            log.info("UserDetails found: {}", userDetails.getUsername());

            User currentUser = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> {
                        log.error("User not found in database for email: {}", userDetails.getUsername());
                        return new IllegalArgumentException("User not found");
                    });
            log.info("User entity found: ID={}", currentUser.getId());

            log.info("Calling availabilityService.markSlotAsUnavailable...");
            availabilityService.markSlotAsUnavailable(currentUser, availabilityId);
            log.info("Service call completed successfully");

            return ResponseEntity.ok(ApiResponse.success("Slot marked as unavailable"));
        } catch (IllegalArgumentException e) {
            log.error("Business error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in controller: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to mark slot as unavailable: " + e.getMessage()));
        }
    }
}
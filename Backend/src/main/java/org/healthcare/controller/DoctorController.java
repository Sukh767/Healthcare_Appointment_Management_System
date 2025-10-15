package org.healthcare.controller;

import org.healthcare.dto.request.auth.ChangePasswordRequest;
import org.healthcare.dto.response.profile.DoctorProfileResponse;
import org.healthcare.dto.request.profile.UpdateDoctorProfileRequest;
import org.healthcare.dto.response.profile.DoctorPublicProfileResponse;
import jakarta.validation.Valid;
import org.healthcare.dto.response.profile.DoctorResponse;
import org.healthcare.repository.UserRepository;
import org.healthcare.service.DoctorService;
import org.healthcare.response.ApiResponse;
import org.healthcare.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
@Slf4j
public class DoctorController {

    private final DoctorService doctorService;
    private final UserRepository userRepository;

    @GetMapping("/top-rated")
    public ResponseEntity<ApiResponse<List<DoctorResponse>>> getTopRatedDoctors() {
        log.info("Request received for /api/doctors/top-rated");
        List<DoctorResponse> topDoctors = doctorService.getTopRatedDoctors();
        log.info("Successfully fetched {} top-rated doctors.", topDoctors.size());
        return ResponseEntity.ok(ApiResponse.success(topDoctors));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Getting doctor profile for: {}", username);

            User currentUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            DoctorProfileResponse profile = doctorService.getDoctorProfile(currentUser);
            return ResponseEntity.ok(profile);
        } catch (IllegalArgumentException e) {
            log.error("Error getting doctor profile: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting doctor profile: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to get doctor profile"));
        }
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateDoctorProfileRequest profileDto) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Updating doctor profile for: {}", username);

            User currentUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            DoctorProfileResponse updatedProfile = doctorService.updateDoctorProfile(currentUser, profileDto);
            return ResponseEntity.ok(ApiResponse.success(updatedProfile));
        } catch (IllegalArgumentException e) {
            log.error("Error updating doctor profile: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error updating doctor profile: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to update doctor profile"));
        }
    }

    @PatchMapping("/me/change-password")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest passwordDto) {
        try {
            if (userDetails == null) {
                log.error("UserDetails is null - authentication failed");
                return ResponseEntity.status(401).body(ApiResponse.error("Authentication failed"));
            }

            String username = userDetails.getUsername();
            log.info("Changing password for doctor: {}", username);

            // Fetch User entity manually
            User currentUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            doctorService.changePassword(currentUser, passwordDto);
            log.info("Password changed successfully for doctor: {}", username);

            return ResponseEntity.ok(ApiResponse.success("Password changed successfully."));
        } catch (IllegalArgumentException e) {
            log.error("Error changing password: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error changing password: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to change password"));
        }
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<DoctorPublicProfileResponse>>> getAllDoctors() {
        try {
            List<DoctorPublicProfileResponse> doctors = doctorService.getAllDoctorsForPatients();
            log.info("Successfully fetched {} doctors for patients", doctors.size());
            return ResponseEntity.ok(ApiResponse.success(doctors));
        } catch (Exception e) {
            log.error("Error fetching all doctors: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to fetch doctors"));
        }
    }
}
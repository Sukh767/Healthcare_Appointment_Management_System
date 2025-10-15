package org.healthcare.service.impl;


import org.healthcare.dto.request.auth.ChangePasswordRequest;
import org.healthcare.dto.response.availability.AvailabilityResponse;
import org.healthcare.dto.response.profile.DoctorPublicProfileResponse;
import org.healthcare.dto.response.profile.DoctorResponse;
import org.healthcare.dto.response.profile.DoctorProfileResponse;
import org.healthcare.dto.request.profile.UpdateDoctorProfileRequest;

import org.healthcare.enums.SlotStatus;
import org.healthcare.repository.DoctorAvailabilityRepository;
import org.healthcare.entity.Doctor;
import org.healthcare.entity.User;
import org.healthcare.repository.DoctorRepository;
import org.healthcare.repository.UserRepository;
import org.healthcare.service.DoctorService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service implementation for doctor-related operations.
 * Implements methods for public data fetching and secured profile management.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class DoctorServiceImpl implements DoctorService {

//    private static final Logger log = LoggerFactory.getLogger(DoctorServiceImpl.class);
    // --- DEPENDENCIES ---
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DoctorAvailabilityRepository availabilityRepository;

    /**
     * Fetches a list of the top 3 rated doctors for public display.
     * @return A list of DoctorDto objects.
     */
    @Override
    public List<DoctorResponse> getTopRatedDoctors() {
        log.info("Fetching top 3 rated doctors.");
        Pageable topThree = PageRequest.of(0, 3);
        List<Doctor> doctors = doctorRepository.findTopRatedDoctors(topThree);
        return doctors.stream()
                .map(this::convertToPublicDto)
                .collect(Collectors.toList());
    }

    /**
     * Retrieves the full profile of the currently authenticated doctor.
     * @param currentUser The authenticated User object.
     * @return A DTO with the doctor's detailed profile information.
     */
    /**
     * Retrieves the full profile of the currently authenticated doctor.
     */
    @Override
    public DoctorProfileResponse getDoctorProfile(User currentUser) {
        try {
            if (currentUser == null) {
                log.error("currentUser is NULL — check your @AuthenticationPrincipal mapping!");
                throw new IllegalArgumentException("Authenticated user not found.");
            }

            String username = currentUser.getUsername();
            log.info("DoctorServiceImpl.getDoctorProfile() - username={}", username);

            User managedUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));

            log.info("User found: id={}, role={}", managedUser.getId(), managedUser.getRole());

            Doctor doctor = doctorRepository.findByUser(managedUser)
                    .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for user: " + managedUser.getEmail()));

            log.info("Doctor entity found: id={}, name={}", doctor.getId(), doctor.getName());

            DoctorProfileResponse response = DoctorProfileResponse.fromEntity(doctor);

            log.info("DoctorProfileResponse built successfully for doctor ID {}", doctor.getId());
            return response;

        } catch (Exception e) {
            log.error("Error in getDoctorProfile(): {}", e.getMessage(), e);
            throw e;
        }
    }

    /**
     * Updates the profile information for the currently authenticated doctor.
     * @param currentUser The authenticated User object.
     * @param profileDto DTO containing the fields to update.
     * @return The updated doctor profile DTO.
     */
    @Override
    @Transactional
    public DoctorProfileResponse updateDoctorProfile(User currentUser, UpdateDoctorProfileRequest profileDto) {
        log.info("updateDoctorProfile called for principal: {}", currentUser == null ? "null" : currentUser.getEmail());
        log.info("Payload: {}", profileDto);

        try {
            String username = currentUser.getUsername();

            User managedUser = userRepository.findByEmail(username)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + username));
            log.info("Managed user found: id={}", managedUser.getId());

            Doctor doctor = findDoctorByUser(managedUser);
            log.info("Doctor before update: id={}, name={}", doctor.getId(), doctor.getName());

            doctor.setName(profileDto.getName());
            doctor.setSpecialization(profileDto.getSpecialization());
            doctor.setExp(profileDto.getExp());
            doctor.setQualification(profileDto.getQualification());

            Doctor updatedDoctor = doctorRepository.saveAndFlush(doctor);
            log.info("Updated profile for doctor ID: {}", updatedDoctor.getId());

            return DoctorProfileResponse.fromEntity(updatedDoctor);
        } catch (Exception e) {
            log.error("Failed to update doctor profile", e);
            throw e;
        }
    }

    /**
     * Changes the password for the currently authenticated user.
     * @param currentUser The authenticated User object.
     * @param passwordDto DTO containing the current and new passwords.
     */

    @Override
    @Transactional
    public void changePassword(User currentUser, ChangePasswordRequest passwordDto) {
        try {
            log.info("=== STARTING PASSWORD CHANGE ===");
            log.info("Received request for user: {}", currentUser.getEmail());

            //  Get a managed entity from the database
            User managedUser = userRepository.findById(currentUser.getId())
                    .orElseThrow(() -> {
                        log.error("User not found in database with ID: {}", currentUser.getId());
                        return new IllegalArgumentException("User not found");
                    });

            log.info("Found managed user: ID={}, Email={}", managedUser.getId(), managedUser.getEmail());

            // 1. Verify the current password
            log.info("Verifying current password...");
            String providedCurrentPassword = passwordDto.getCurrentPassword();

            if (providedCurrentPassword == null || providedCurrentPassword.trim().isEmpty()) {
                log.error("Current password is null or empty");
                throw new BadCredentialsException("Current password is required");
            }

            boolean passwordMatches = passwordEncoder.matches(providedCurrentPassword, managedUser.getPassword());
            log.info("Password match result: {}", passwordMatches);

            if (!passwordMatches) {
                log.warn("Password change failed: Incorrect current password for user {}", managedUser.getEmail());
                throw new BadCredentialsException("Incorrect current password provided.");
            }

            // 2. Validate new password
            String newPassword = passwordDto.getNewPassword();
            if (newPassword == null || newPassword.trim().isEmpty()) {
                log.error("New password is null or empty");
                throw new IllegalArgumentException("New password is required");
            }

            if (newPassword.length() < 6) {
                log.error("New password too short: {} characters", newPassword.length());
                throw new IllegalArgumentException("New password must be at least 6 characters long");
            }

            // 3. Encode and set the new password
            log.info("Encoding new password...");
            String newEncodedPassword = passwordEncoder.encode(newPassword);
            managedUser.setPassword(newEncodedPassword);

            // 4. Save the updated user
            log.info("Saving updated user...");
            User savedUser = userRepository.save(managedUser);
            log.info("Password changed successfully for user: {}", savedUser.getEmail());
            log.info("=== PASSWORD CHANGE COMPLETED ===");

        } catch (BadCredentialsException e) {
            log.error("Bad credentials during password change: {}", e.getMessage());
            throw e;
        } catch (IllegalArgumentException e) {
            log.error("Validation error during password change: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error during password change: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to change password: " + e.getMessage());
        }
    }

    /**
     * A private helper method to find a Doctor profile using the associated User account.
     * Throws an exception if no profile is found.
     * @param user The User entity.
     * @return The found Doctor entity.
     */
    private Doctor findDoctorByUser(User user) {
        return doctorRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for the current user."));
    }

    @Override
    public List<DoctorPublicProfileResponse> getAllDoctorsForPatients() {
        List<Doctor> allDoctors = doctorRepository.findAll();

        return allDoctors.stream().map(doctor -> {
            List<AvailabilityResponse> availableSlots = availabilityRepository
                    // --- FIX: Call the new repository method ---
                    .findByDoctorAndDateAfterAndStatus(doctor, LocalDate.now().minusDays(1), SlotStatus.AVAILABLE)
                    .stream()
                    .map(AvailabilityResponse::fromEntity)
                    .collect(Collectors.toList());

            return DoctorPublicProfileResponse.fromEntity(doctor, availableSlots);
        }).collect(Collectors.toList());
    }

    /**
     * Converts a Doctor entity to its public-facing DTO representation.
     * @param doctor The Doctor entity.
     * @return A DoctorResponse object.
     */
    private DoctorResponse convertToPublicDto(Doctor doctor) {
        return DoctorResponse.builder()
                .id(doctor.getId())
                .name(doctor.getName())
                .specialization(doctor.getSpecialization())
                .rating(doctor.getRating())
                .exp(doctor.getExp())
                .build();
    }
}
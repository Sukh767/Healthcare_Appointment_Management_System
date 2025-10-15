package org.healthcare.controller;


import lombok.RequiredArgsConstructor;
import org.healthcare.dto.response.profile.PatientProfileResponse;
import org.healthcare.dto.request.profile.UpdatePatientProfileRequest;
import org.healthcare.entity.User;
import org.healthcare.repository.UserRepository;
import org.healthcare.service.PatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PATIENT')")
public class PatientController {

    private final PatientService patientService;
    private final UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<PatientProfileResponse> getMyProfile(@AuthenticationPrincipal UserDetails principal){

        User currentUser = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found for current principal"));

        PatientProfileResponse profile = patientService.getPatientProfile(currentUser);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me")
    public ResponseEntity<PatientProfileResponse> updateMyProfile(
            @AuthenticationPrincipal UserDetails principal ,
            @RequestBody UpdatePatientProfileRequest profileDto){

        User currentUser = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found for current principal"));

        PatientProfileResponse updateProfile = patientService.updatePatientProfile(currentUser , profileDto);
        return ResponseEntity.ok(updateProfile);
    }
}
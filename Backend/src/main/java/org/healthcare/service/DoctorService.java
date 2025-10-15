package org.healthcare.service;

import org.healthcare.dto.request.auth.ChangePasswordRequest;
import org.healthcare.dto.response.profile.DoctorResponse;
import org.healthcare.dto.response.profile.DoctorProfileResponse;
import org.healthcare.dto.request.profile.UpdateDoctorProfileRequest;
import org.healthcare.dto.response.profile.DoctorPublicProfileResponse;
import org.healthcare.entity.User;


import java.util.List;

public interface DoctorService {
    /**
     * Get top-rated doctor
     * @return List of doctor's profile 
     */
    List<DoctorResponse> getTopRatedDoctors();

    /**
     * Get loggedIn User(Doctor) profile Details
     * @return Doctor profile details
     */
    DoctorProfileResponse getDoctorProfile(User currentUser);

    /**
     * Update Doctor Profile information - Patch request
     */
    DoctorProfileResponse updateDoctorProfile(User currentUser, UpdateDoctorProfileRequest profileDto);

    /*
     * Update Doctor profile password
     */
    void changePassword(User currentUser, ChangePasswordRequest passwordDto);

    List<DoctorPublicProfileResponse> getAllDoctorsForPatients();
}

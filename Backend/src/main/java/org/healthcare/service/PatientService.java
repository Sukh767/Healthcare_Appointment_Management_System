package org.healthcare.service;

import org.healthcare.dto.response.profile.PatientProfileResponse;
import org.healthcare.dto.request.profile.UpdatePatientProfileRequest;
import org.healthcare.entity.User;

public interface PatientService {
    PatientProfileResponse getPatientProfile(User currentUser);
    PatientProfileResponse updatePatientProfile(User currentUser, UpdatePatientProfileRequest profileDto);
}

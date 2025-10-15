package org.healthcare.service.impl;


import lombok.RequiredArgsConstructor;
import org.healthcare.dto.response.profile.PatientProfileResponse;
import org.healthcare.dto.request.profile.UpdatePatientProfileRequest;
import org.healthcare.entity.Patient;
import org.healthcare.entity.User;
import org.healthcare.repository.PatientRepository;
import org.healthcare.service.PatientService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public  class PatientServiceImpl implements PatientService {
    private final PatientRepository patientRepository;

    private Patient findPatientByUser(User user) {
        return patientRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found for the current user."));
    }

    public PatientProfileResponse getPatientProfile(User currentUser){
        Patient patient = findPatientByUser(currentUser);
        return  PatientProfileResponse.fromEntity(patient);
    }

    public PatientProfileResponse updatePatientProfile (User currentUser , UpdatePatientProfileRequest profileDto){
        Patient patient = findPatientByUser(currentUser);
        patient.setName(profileDto.getName());
        patient.setAge(profileDto.getAge());
        patient.setBloodGroup(profileDto.getBloodGroup());
        patient.setPhoneNumber(profileDto.getPhoneNumber());
        patient.setAddress(profileDto.getAddress());
        patient.setGender(profileDto.getGender());

        Patient updatedPatient = patientRepository.save(patient);
        return PatientProfileResponse.fromEntity(updatedPatient);
    }
}

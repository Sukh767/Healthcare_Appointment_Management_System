package org.healthcare.service;

import org.healthcare.dto.request.availability.GenerateScheduleRequest;
import org.healthcare.dto.request.availability.MarkBreakRequest;
import org.healthcare.dto.response.availability.AvailabilityResponse;
import org.healthcare.entity.User;

import java.time.LocalDate;
import java.util.List;

public interface DoctorAvailabilityService {

    /**
     * Generates a full day's worth of slots for a doctor based on their working hours.
     * Replaces the old addAvailability method.
     */
    void generateMasterSchedule(User doctorUser, GenerateScheduleRequest request);

    /**
     * Marks a range of time slots as UNAVAILABLE for a doctor's break.
     * Replaces the old updateAvailability and deleteAvailability methods for the doctor's workflow.
     */
    void markSlotsAsUnavailable(User doctorUser, MarkBreakRequest request);

    /**
     * Retrieves all availability slots for the currently authenticated doctor.
     * This method is still useful for the doctor's dashboard.
     */
    List<AvailabilityResponse> getAllAvailability(User doctorUser);

    List<AvailabilityResponse> getAvailabilityForDate(User doctorUser, LocalDate date);


    void clearAvailabilityForDate(User doctorUser, LocalDate date);


    void markSlotAsUnavailable(User doctorUser, Long availabilityId);
}
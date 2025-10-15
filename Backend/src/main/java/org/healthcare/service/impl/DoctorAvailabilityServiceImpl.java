package org.healthcare.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.request.availability.GenerateScheduleRequest;
import org.healthcare.dto.request.availability.MarkBreakRequest;
import org.healthcare.dto.response.availability.AvailabilityResponse;
import org.healthcare.entity.Doctor;
import org.healthcare.entity.DoctorAvailability;
import org.healthcare.entity.User;
import org.healthcare.enums.SlotStatus;
import org.healthcare.repository.DoctorAvailabilityRepository;
import org.healthcare.repository.DoctorRepository;
import org.healthcare.repository.UserRepository;
import org.healthcare.service.DoctorAvailabilityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorAvailabilityServiceImpl implements DoctorAvailabilityService {

    private final DoctorAvailabilityRepository availabilityRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    // ---------------------------------------------------------------------
    // 1️⃣ Generate Daily Master Schedule
    // ---------------------------------------------------------------------
    @Override
    @Transactional
    public void generateMasterSchedule(User doctorUser, GenerateScheduleRequest request) {
        Doctor doctor = findDoctorByUser(doctorUser);

        // Remove any existing slots for the same date
        List<DoctorAvailability> existingSlots = availabilityRepository.findByDoctorAndDate(doctor, request.getDate());
        if (!existingSlots.isEmpty()) {
            availabilityRepository.deleteAll(existingSlots);
            log.info("Cleared {} existing slots for date: {}", existingSlots.size(), request.getDate());
        }

        // Create 30-min slots
        List<DoctorAvailability> newSlots = new ArrayList<>();
        LocalTime startTime = request.getStartTime();
        LocalTime endTime = request.getEndTime();
        int slotDuration = 30;

        for (LocalTime time = startTime; time.isBefore(endTime); time = time.plusMinutes(slotDuration)) {
            newSlots.add(DoctorAvailability.builder()
                    .doctor(doctor)
                    .date(request.getDate())
                    .timeSlot(time.format(DateTimeFormatter.ofPattern("HH:mm")))
                    .status(SlotStatus.AVAILABLE)
                    .build());
        }

        availabilityRepository.saveAll(newSlots);
        log.info("Generated {} slots for Doctor ID {} on {}", newSlots.size(), doctor.getId(), request.getDate());
    }

    // ---------------------------------------------------------------------
    // 2️⃣ Mark a Single Slot as UNAVAILABLE
    // ---------------------------------------------------------------------
    @Override
    @Transactional
    public void markSlotAsUnavailable(User doctorUser, Long availabilityId) {
        try {
            log.info("=== START markSlotAsUnavailable ===");
            log.info("Doctor email: {}, Slot ID: {}", doctorUser.getEmail(), availabilityId);

            User managedUser = userRepository.findByEmail(doctorUser.getEmail())
                    .orElseThrow(() -> new IllegalArgumentException("User not found for email: " + doctorUser.getEmail()));

            Doctor doctor = doctorRepository.findByUser(managedUser)
                    .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for the current user."));

            DoctorAvailability slot = availabilityRepository.findByIdWithLock(availabilityId)
                    .orElseThrow(() -> new IllegalArgumentException("Availability slot not found"));

            if (!slot.getDoctor().getId().equals(doctor.getId())) {
                throw new IllegalArgumentException("You do not have permission to modify this slot");
            }

            slot.setStatus(SlotStatus.UNAVAILABLE);
            availabilityRepository.save(slot);

            log.info("Slot {} marked UNAVAILABLE for Doctor ID {}", availabilityId, doctor.getId());
            log.info("=== END markSlotAsUnavailable ===");
        } catch (Exception e) {
            log.error("Error marking slot unavailable: {}", e.getMessage(), e);
            throw e;
        }
    }

    // ---------------------------------------------------------------------
    // 3️⃣ Mark Multiple Slots as UNAVAILABLE (Break Time)
    // ---------------------------------------------------------------------
    @Override
    @Transactional
    public void markSlotsAsUnavailable(User doctorUser, MarkBreakRequest request) {
        try {
            log.info("=== START markSlotsAsUnavailable ===");
            log.info("Doctor email: {}, Date: {}, From: {}, To: {}",
                    doctorUser.getEmail(), request.getDate(), request.getStartTime(), request.getEndTime());

            Doctor doctor = findDoctorByUser(doctorUser);

            // Generate list of 30-minute slots in the range
            List<String> timeSlots = calculateSlotsInRange(request.getStartTime(), request.getEndTime());
            log.info("Calculated {} slots between {} and {}", timeSlots.size(), request.getStartTime(), request.getEndTime());

            // Update all selected slots to UNAVAILABLE
            availabilityRepository.updateSlotStatusForTimeRange(
                    doctor,
                    request.getDate(),
                    timeSlots,
                    SlotStatus.UNAVAILABLE
            );

            log.info("Marked {} slots as UNAVAILABLE for Doctor ID {} on {}",
                    timeSlots.size(), doctor.getId(), request.getDate());
            log.info("=== END markSlotsAsUnavailable ===");
        } catch (Exception e) {
            log.error("Error marking multiple slots unavailable: {}", e.getMessage(), e);
            throw e;
        }
    }

    // ---------------------------------------------------------------------
    // 4️⃣ Get All Availability (All Dates)
    // ---------------------------------------------------------------------
    @Override
    public List<AvailabilityResponse> getAllAvailability(User doctorUser) {
        Doctor doctor = findDoctorByUser(doctorUser);
        return availabilityRepository.findByDoctorOrderByDateAscTimeSlotAsc(doctor)
                .stream()
                .map(AvailabilityResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ---------------------------------------------------------------------
    // 5️⃣ Get Availability for a Specific Date
    // ---------------------------------------------------------------------
    public List<AvailabilityResponse> getAvailabilityForDate(User doctorUser, LocalDate date) {
        Doctor doctor = findDoctorByUser(doctorUser);
        return availabilityRepository.findByDoctorAndDate(doctor, date)
                .stream()
                .map(AvailabilityResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ---------------------------------------------------------------------
    // 6️⃣ Clear Availability for a Date
    // ---------------------------------------------------------------------
    @Transactional
    public void clearAvailabilityForDate(User doctorUser, LocalDate date) {
        Doctor doctor = findDoctorByUser(doctorUser);
        List<DoctorAvailability> slots = availabilityRepository.findByDoctorAndDate(doctor, date);
        if (!slots.isEmpty()) {
            availabilityRepository.deleteAll(slots);
            log.info("Cleared {} slots for Doctor ID {} on {}", slots.size(), doctor.getId(), date);
        }
    }

    // ---------------------------------------------------------------------
    // 🔹 Helper Methods
    // ---------------------------------------------------------------------
    private Doctor findDoctorByUser(User user) {
        User managedUser = userRepository.findByEmail(user.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found for email: " + user.getEmail()));
        return doctorRepository.findByUser(managedUser)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for the current user."));
    }

    private List<String> calculateSlotsInRange(LocalTime startTime, LocalTime endTime) {
        List<String> slots = new ArrayList<>();
        int slotDuration = 30;
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm");

        for (LocalTime time = startTime; time.isBefore(endTime); time = time.plusMinutes(slotDuration)) {
            slots.add(time.format(formatter));
        }
        return slots;
    }
}

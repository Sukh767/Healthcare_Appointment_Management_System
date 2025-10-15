package org.healthcare.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.request.appointment.BookAppointmentRequest;
import org.healthcare.entity.*;
import org.healthcare.enums.AppointmentStatus;
import org.healthcare.enums.SlotStatus;
import org.healthcare.repository.*;
import org.healthcare.service.AppointmentService;
import org.healthcare.service.NotificationService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final DoctorAvailabilityRepository availabilityRepository;


    @Override
    @Transactional
    public AppointmentResponseDTO bookAppointment(User patientUser, BookAppointmentRequest bookingDetails) {
        log.info("Attempting to book slot ID: {} for user: {}", bookingDetails.getAvailabilityId(), patientUser.getEmail());
        Patient patient = patientRepository.findByUser(patientUser)
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found."));

        // 1. Find an AVAILABLE slot and lock it.
        DoctorAvailability slot = availabilityRepository
                .findByAvailabilityIdAndStatus(bookingDetails.getAvailabilityId(), SlotStatus.AVAILABLE)
                .orElseThrow(() -> new IllegalStateException("This time slot is no longer available."));

        // 2. Change the slot status to PENDING. This reserves the slot.
        slot.setStatus(SlotStatus.PENDING);
        availabilityRepository.save(slot);
        log.info("Slot {} successfully marked as PENDING.", slot.getAvailabilityId());

        // 3. Create the appointment and link it to the availability slot.
        Appointment newAppointment = Appointment.builder()
                .patient(patient)
                .doctor(slot.getDoctor())
                .date(slot.getDate())
                .timeSlot(slot.getTimeSlot())
                .reason(bookingDetails.getReason())
                .specialty(slot.getDoctor().getSpecialization())
                .status(AppointmentStatus.Waiting)
                .availability(slot) // <-- FIX: Create the link to the slot
                .build();

        Appointment savedAppointment = appointmentRepository.save(newAppointment);

        // 4. Notify the doctor.
        String notificationMessage = "You have a new appointment request from " + patient.getName() + " for " + savedAppointment.getDate();
        notificationService.createNotification(slot.getDoctor().getUser(), notificationMessage);

        return AppointmentResponseDTO.fromEntity(savedAppointment);
    }


    @Override
    public List<AppointmentResponseDTO> getAppointmentsForDoctor(User doctorUser) {
        log.info("Getting appointments for doctor email: {}", doctorUser.getEmail());

        Doctor doctor = doctorRepository.findByUser(doctorUser)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found."));

        List<Appointment> appointments = appointmentRepository.findByDoctor(doctor);
        log.info("Found {} appointments for doctor: {}", appointments.size(), doctor.getName());

        return appointments.stream()
                .map(AppointmentResponseDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponseDTO> getAppointmentsForPatient(User patientUser) {
        log.info("Getting all appointments for patient email: {}", patientUser.getEmail());

        Patient patient = findPatientByUser(patientUser);

        List<Appointment> appointments = appointmentRepository.findByPatient(patient);
        log.info("Found {} appointments for patient: {}", appointments.size(), patient.getName());

        return appointments.stream()
                .map(AppointmentResponseDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AppointmentResponseDTO updateAppointmentStatus(Long appointmentId, User doctorUser, AppointmentStatus newStatus) {
        log.info("Updating appointment ID {} to status: {}", appointmentId, newStatus);

        Doctor doctor = doctorRepository.findByUser(doctorUser)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found."));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found."));

        // Security Check: Verify the doctor owns this appointment
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new AccessDeniedException("You do not have permission to modify this appointment.");
        }

        // --- Add logic to manage the availability slot's status ---
        DoctorAvailability slot = appointment.getAvailability();
        if (slot != null) {
            if (newStatus == AppointmentStatus.Booked) {
                // If doctor ACCEPTS, mark the slot as permanently BOOKED.
                slot.setStatus(SlotStatus.BOOKED);
                log.info("Slot {} marked as BOOKED following appointment confirmation.", slot.getAvailabilityId());
            } else if (newStatus == AppointmentStatus.Cancelled) {
                // If doctor DECLINES (or cancels later), make the slot AVAILABLE again.
                slot.setStatus(SlotStatus.AVAILABLE);
                log.info("Slot {} marked as AVAILABLE following appointment cancellation.", slot.getAvailabilityId());
            }
            availabilityRepository.save(slot);
        }

        // Update the appointment's status
        appointment.setStatus(newStatus);
        Appointment updatedAppointment = appointmentRepository.save(appointment);

        // Notify the patient of the update
        String statusText = newStatus == AppointmentStatus.Booked ? "confirmed" : "cancelled";
        String notificationMessage = "Dr. " + doctor.getName() + " has " + statusText + " your appointment for " + updatedAppointment.getDate();
        notificationService.createNotification(appointment.getPatient().getUser(), notificationMessage);

        return AppointmentResponseDTO.fromEntity(updatedAppointment);
    }

    @Override
    public List<AppointmentResponseDTO> getUpcomingAppointmentsForPatient(User patientUser) {
        log.info("Getting upcoming appointments for patient email: {}", patientUser.getEmail());

        Patient patient = findPatientByUser(patientUser);
        LocalDate today = LocalDate.now();

        List<Appointment> appointments = appointmentRepository.findByPatientAndDateGreaterThanEqualOrderByDateAscTimeSlotAsc(patient, today);
        log.info("Found {} upcoming appointments for patient: {}", appointments.size(), patient.getName());

        return appointments.stream()
                .map(AppointmentResponseDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponseDTO> getAppointmentHistoryForPatient(User patientUser) {
        log.info("Getting appointment history for patient email: {}", patientUser.getEmail());

        Patient patient = findPatientByUser(patientUser);
        LocalDate today = LocalDate.now();

        List<Appointment> appointments = appointmentRepository.findByPatientAndDateBeforeOrderByDateDescTimeSlotDesc(patient, today);
        log.info("Found {} historical appointments for patient: {}", appointments.size(), patient.getName());

        return appointments.stream()
                .map(AppointmentResponseDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AppointmentResponseDTO updateAppointmentReason(Long appointmentId, User patientUser, String newReason) {
        log.info("Updating appointment reason: ID {}, Patient email: {}", appointmentId, patientUser.getEmail());

        Patient patient = findPatientByUser(patientUser);
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found."));

        // Security check: ensure the patient owns this appointment
        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new AccessDeniedException("You do not have permission to modify this appointment.");
        }

        // Business rule: only allow updates for 'Waiting' or 'Booked' appointments
        if (appointment.getStatus() != AppointmentStatus.Waiting && appointment.getStatus() != AppointmentStatus.Booked) {
            throw new IllegalStateException("Cannot update an appointment that is already " + appointment.getStatus());
        }

        appointment.setReason(newReason);
        Appointment updatedAppointment = appointmentRepository.save(appointment);
        log.info("Appointment reason updated successfully: ID {}", updatedAppointment);

        return AppointmentResponseDTO.fromEntity(updatedAppointment);
    }

    @Override
    @Transactional
    public AppointmentResponseDTO cancelAppointmentByPatient(Long appointmentId, User patientUser) {
        log.info("Cancelling appointment by patient: ID {}, Patient email: {}", appointmentId, patientUser.getEmail());

        Appointment appointment = findAndVerifyPatientAppointment(appointmentId, patientUser);

        // Business rule: only allow cancellation for upcoming appointments
        if (appointment.getStatus() != AppointmentStatus.Waiting && appointment.getStatus() != AppointmentStatus.Booked) {
            throw new IllegalStateException("Cannot cancel an appointment that is already " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.Cancelled);
        Appointment updatedAppointment = appointmentRepository.save(appointment);
        log.info("Appointment cancelled successfully: ID {}", updatedAppointment);

        // Notify the doctor about the cancellation
        String message = "Appointment with " + appointment.getPatient().getName() + " on " + updatedAppointment.getDate() + " has been cancelled by the patient.";
        notificationService.createNotification(updatedAppointment.getDoctor().getUser(), message);

        return AppointmentResponseDTO.fromEntity(updatedAppointment);
    }

    // Helper method to reduce code duplication
    private Appointment findAndVerifyPatientAppointment(Long appointmentId, User patientUser) {
        Patient patient = findPatientByUser(patientUser);
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found."));

        // Security check: ensure the patient owns this appointment
        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new AccessDeniedException("You do not have permission to modify this appointment.");
        }
        return appointment;
    }

    private Patient findPatientByUser(User user) {
        log.info("Finding patient for user email: {}", user.getEmail());

        return patientRepository.findByUser(user)
                .orElseThrow(() -> {
                    log.error("Patient profile not found for user email: {}", user.getEmail());
                    return new IllegalArgumentException("Patient profile not found.");
                });
    }
}
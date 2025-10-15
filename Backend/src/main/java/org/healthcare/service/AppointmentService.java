package org.healthcare.service;


import org.healthcare.dto.response.appointment.AppointmentResponseDTO;
import org.healthcare.dto.request.appointment.BookAppointmentRequest;
import org.healthcare.entity.Appointment;
import org.healthcare.entity.User;
import org.healthcare.enums.AppointmentStatus;

import java.util.List;

public interface AppointmentService {
    AppointmentResponseDTO bookAppointment(User patientUser, BookAppointmentRequest bookingDetails);
    List<AppointmentResponseDTO> getAppointmentsForDoctor(User doctorUser);
    AppointmentResponseDTO updateAppointmentStatus(Long appointmentId, User doctorUser, AppointmentStatus newStatus);

    List<AppointmentResponseDTO> getAppointmentsForPatient(User patientUser);
    List<AppointmentResponseDTO> getUpcomingAppointmentsForPatient(User patientUser);
    List<AppointmentResponseDTO> getAppointmentHistoryForPatient(User patientUser);
    AppointmentResponseDTO updateAppointmentReason(Long appointmentId, User patientUser, String newReason);
    AppointmentResponseDTO cancelAppointmentByPatient(Long appointmentId, User patientUser);
}
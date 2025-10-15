package org.healthcare.repository;


import org.healthcare.entity.Appointment;
import org.healthcare.entity.Doctor;
import org.healthcare.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

        List<Appointment> findByDoctor(Doctor doctor);
        List<Appointment> findByPatient(Patient patient);

        List<Appointment> findByPatientAndDateGreaterThanEqualOrderByDateAscTimeSlotAsc(Patient patient, LocalDate date);
        List<Appointment> findByPatientAndDateBeforeOrderByDateDescTimeSlotDesc(Patient patient, LocalDate date);

        @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor = :doctor")
        List<Patient> findDistinctPatientsByDoctor(Doctor doctor);

        // --- ADD THIS MISSING METHOD ---
        /**
         * Finds all appointments between a specific doctor and patient, sorted by the most recent first.
         * @param doctor The doctor entity.
         * @param patient The patient entity.
         * @return A list of appointments.
         */
        List<Appointment> findByDoctorAndPatientOrderByDateDesc(Doctor doctor, Patient patient);


        /**
         * Search methods for patients
         */

        @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor = :doctor AND LOWER(a.patient.name) LIKE LOWER(CONCAT('%', :name, '%'))")
        List<Patient> findDistinctPatientsByDoctorAndNameContaining(@Param("doctor") Doctor doctor, @Param("name") String name);

        @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor = :doctor AND LOWER(a.patient.user.email) LIKE LOWER(CONCAT('%', :email, '%'))")
        List<Patient> findDistinctPatientsByDoctorAndEmailContaining(@Param("doctor") Doctor doctor, @Param("email") String email);

        @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor = :doctor AND LOWER(a.patient.name) LIKE LOWER(CONCAT('%', :name, '%')) AND LOWER(a.patient.user.email) LIKE LOWER(CONCAT('%', :email, '%'))")
        List<Patient> findDistinctPatientsByDoctorAndNameContainingAndEmailContaining(@Param("doctor") Doctor doctor, @Param("name") String name, @Param("email") String email);
}
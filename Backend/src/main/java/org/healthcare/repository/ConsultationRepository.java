package org.healthcare.repository;


import org.healthcare.entity.Appointment;
import org.healthcare.entity.Consultation;
import org.healthcare.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    Optional<Consultation> findByAppointment(Appointment appointment);
    List<Consultation> findByPatientOrderByDateDesc(Patient patient);
}
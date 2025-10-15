package org.healthcare.repository;


import org.healthcare.entity.Patient;
import org.healthcare.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient , Long> {
    Optional<Patient> findByUser(User user);
}

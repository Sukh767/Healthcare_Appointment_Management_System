package org.healthcare.repository;

import jakarta.persistence.LockModeType;
import org.healthcare.entity.Doctor;
import org.healthcare.entity.DoctorAvailability;
import org.healthcare.enums.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, Long> {

    List<DoctorAvailability> findByDoctorAndDate(Doctor doctor, LocalDate date);

    List<DoctorAvailability> findByDoctorOrderByDateAscTimeSlotAsc(Doctor doctor);

    @Modifying
    @Query("UPDATE DoctorAvailability da SET da.status = :status WHERE da.doctor = :doctor AND da.date = :date AND da.timeSlot IN :timeSlots")
    void updateSlotStatusForTimeRange(@Param("doctor") Doctor doctor,
                                      @Param("date") LocalDate date,
                                      @Param("timeSlots") List<String> timeSlots,
                                      @Param("status") SlotStatus status);

    /**
     * --- FIX: Remove the old method and replace it with this one ---
     * Finds slots for a doctor after a date with a specific status.
     * @param doctor The doctor entity.
     * @param date The date to search after.
     * @param status The status to filter by (e.g., SlotStatus.AVAILABLE).
     * @return A list of doctor slots.
     */
    List<DoctorAvailability> findByDoctorAndDateAfterAndStatus(Doctor doctor, LocalDate date, SlotStatus status);

    /**
     * Finds a slot by its ID only if its status is AVAILABLE.
     * The PESSIMISTIC_WRITE lock ensures that no other transaction can
     * read or modify this row until the current transaction is complete.
     */
//    @Lock(LockModeType.PESSIMISTIC_WRITE)
//    Optional<DoctorAvailability> findByIdAndStatus(@Param("availabilityId") Long availabilityId, SlotStatus status);

    /**
     * --- FIX: Renamed the method from 'findByIdAndStatus' to 'findByAvailabilityIdAndStatus' ---
     * This now correctly matches the 'availabilityId' field in the DoctorAvailability entity.
     * The PESSIMISTIC_WRITE lock ensures that no other transaction can
     * read or modify this row until the current transaction is complete.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT da FROM DoctorAvailability da WHERE da.availabilityId = :availabilityId AND da.status = :status")
    Optional<DoctorAvailability> findByAvailabilityIdAndStatus(@Param("availabilityId") Long availabilityId,
                                                               @Param("status") SlotStatus status);


    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT da FROM DoctorAvailability da WHERE da.availabilityId = :availabilityId")
    Optional<DoctorAvailability> findByIdWithLock(@Param("availabilityId") Long availabilityId);

}
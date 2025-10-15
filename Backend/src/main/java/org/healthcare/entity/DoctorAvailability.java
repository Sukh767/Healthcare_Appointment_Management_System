package org.healthcare.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.healthcare.enums.SlotStatus;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "doctor_availability", uniqueConstraints = {
        // This constraint is perfect and should be kept.
        @UniqueConstraint(columnNames = {"doctor_id", "date", "timeSlot"})
})
public class DoctorAvailability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long availabilityId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    private LocalDate date;

    private String timeSlot; // e.g., "09:00", "09:30"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SlotStatus status;
}
package org.healthcare.enums;

public enum SlotStatus {
    AVAILABLE,    // Default state - can be booked
    BOOKED,       // Patient has booked this slot
    UNAVAILABLE,   // Doctor marked as unavailable (break, etc.)
    PENDING
}
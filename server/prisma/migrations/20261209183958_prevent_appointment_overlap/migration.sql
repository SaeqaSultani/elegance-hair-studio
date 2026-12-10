-- This is an empty migration.
-- Enable GiST support for equality comparisons on text columns
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Prevent overlapping active appointments for the same staff member
ALTER TABLE "Appointment"
ADD CONSTRAINT "Appointment_no_overlapping_active_bookings"
EXCLUDE USING GIST (
    "staffId" WITH =,
    tstzrange("startTime", "endTime", '[)') WITH &&
)
WHERE ("status" IN ('PENDING', 'CONFIRMED'));

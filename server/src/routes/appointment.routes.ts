import { Router } from "express";

import {
  getAvailableAppointmentSlots,
  createNewAppointment,
  getMyAppointments,
  cancelMyAppointment,
  rescheduleMyAppointment,
  getAdminAppointments,
  updateAdminAppointmentStatus,
  getMyStaffAppointments,
  updateMyStaffAppointmentStatus,
} from "../controllers/appointment.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public: View available slots
router.get("/available-slots", getAvailableAppointmentSlots);

// Customer: Create appointment
router.post(
  "/",
  authenticate,
  authorize("CUSTOMER"),
  createNewAppointment
);

// Customer: View own appointments
router.get(
  "/my-appointments",
  authenticate,
  authorize("CUSTOMER"),
  getMyAppointments
);

// Customer: Cancel own appointment
router.patch(
  "/:id/cancel",
  authenticate,
  authorize("CUSTOMER"),
  cancelMyAppointment
);

// Customer: Reschedule own appointment
router.patch(
  "/:id/reschedule",
  authenticate,
  authorize("CUSTOMER"),
  rescheduleMyAppointment
);

// Admin: View all appointments
router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  getAdminAppointments
);

// Admin: Update appointment status
router.patch(
  "/admin/:id/status",
  authenticate,
  authorize("ADMIN"),
  updateAdminAppointmentStatus
);

// Staff: View own appointments
router.get(
  "/staff/my-appointments",
  authenticate,
  authorize("STAFF"),
  getMyStaffAppointments
);

// Staff: Update own appointment status
router.patch(
  "/staff/:id/status",
  authenticate,
  authorize("STAFF"),
  updateMyStaffAppointmentStatus
);
export default router;
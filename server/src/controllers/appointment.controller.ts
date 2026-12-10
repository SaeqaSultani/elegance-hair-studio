
import type { Request, Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  getAvailableSlots,
  createAppointment,
  getCustomerAppointments,
  cancelCustomerAppointment,
  rescheduleCustomerAppointment,
  getAllAppointments,
  updateAppointmentStatus,
  getStaffAppointments,
  updateStaffAppointmentStatus,
} from "../services/appointment.service.js";

import {
  availableSlotsSchema,
  createAppointmentSchema,
} from "../validators/appointment.validator.js";

import { updateAppointmentStatusSchema } from "../validators/appointment-status.validator.js";

import { sendAppointmentNotification } from "../services/appointment-notification.service.js";

// ==========================================
// GET AVAILABLE APPOINTMENT SLOTS
// ==========================================

export async function getAvailableAppointmentSlots(
  req: Request,
  res: Response
) {
  try {
    const validation = availableSlotsSchema.safeParse({
      serviceId: req.query.serviceId,
      date: req.query.date,
      staffId: req.query.staffId,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request parameters",
        errors: validation.error.issues,
      });
    }

    const slots = await getAvailableSlots(validation.data);

    return res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    });
  } catch (error) {
    console.error("Get Available Slots Error:", error);

    if (
      error instanceof Error &&
      error.message === "Service not found or inactive"
    ) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve available slots",
    });
  }
}

// ==========================================
// CREATE APPOINTMENT (CUSTOMER)
// ==========================================

export async function createNewAppointment(
  req: AuthRequest,
  res: Response
) {
  try {
    const validation = createAppointmentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment data",
        errors: validation.error.issues,
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointment = await createAppointment(
      req.user.userId,
      validation.data
    );

    try {
      await sendAppointmentNotification(
        appointment.id,
        "BOOKED"
      );
    } catch (emailError) {
      console.error(
        "Booking email notification failed:",
        emailError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Create Appointment Error:", error);

    if (error instanceof Error) {
      const messages = [
        "Appointment time must be in the future",
        "Active customer account not found",
        "Service not found or inactive",
        "Staff member is unavailable for this service",
        "Appointment must end on the same salon day",
        "Appointment must start on a 15-minute interval",
        "Staff member is not working on this day",
        "Appointment is outside working hours",
        "Appointment overlaps staff break time",
        "Staff member is unavailable during this time",
        "This appointment slot is already booked",
      ];

      if (messages.includes(error.message)) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create appointment",
    });
  }
}

// ==========================================
// GET CUSTOMER APPOINTMENTS
// ==========================================

export async function getMyAppointments(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointments = await getCustomerAppointments(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get My Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve appointments",
    });
  }
}

// ==========================================
// CANCEL APPOINTMENT (CUSTOMER)
// ==========================================

export async function cancelMyAppointment(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointmentId = req.params.id;

    if (
      typeof appointmentId !== "string" ||
      !appointmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointment = await cancelCustomerAppointment(
      appointmentId,
      req.user.userId
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    try {
      await sendAppointmentNotification(
        appointment.id,
        "CANCELLED"
      );
    } catch (emailError) {
      console.error(
        "Appointment cancellation email failed:",
        emailError
      );
    }

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Cancel Appointment Error:", error);

    if (
      error instanceof Error &&
      error.message === "Appointment not found or cannot be cancelled"
    ) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to cancel appointment",
    });
  }
}

// ==========================================
// RESCHEDULE APPOINTMENT (CUSTOMER)
// ==========================================

export async function rescheduleMyAppointment(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointmentId = req.params.id;

    if (
      typeof appointmentId !== "string" ||
      !appointmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const { startTime } = req.body;

    if (
      typeof startTime !== "string" ||
      Number.isNaN(Date.parse(startTime))
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid startTime is required",
      });
    }

    const appointment = await rescheduleCustomerAppointment(
      appointmentId,
      req.user.userId,
      startTime
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    try {
      await sendAppointmentNotification(
        appointment.id,
        "RESCHEDULED"
      );
    } catch (emailError) {
      console.error(
        "Appointment reschedule email failed:",
        emailError
      );
    }

    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Reschedule Appointment Error:", error);

    if (error instanceof Error) {
      const messages = [
        "Invalid appointment date and time",
        "Appointment time must be in the future",
        "Appointment must start on a 15-minute interval",
        "Appointment not found or cannot be rescheduled",
        "Service or staff member is unavailable",
        "Appointment must end on the same salon day",
        "Staff member is not working on this day",
        "Appointment is outside working hours",
        "Appointment overlaps staff break time",
        "Staff member is unavailable during this time",
        "This appointment slot is already booked",
      ];

      if (messages.includes(error.message)) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to reschedule appointment",
    });
  }
}

// ==========================================
// GET ALL APPOINTMENTS (ADMIN)
// ==========================================

export async function getAdminAppointments(
  req: Request,
  res: Response
) {
  try {
    const appointments = await getAllAppointments();

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get Admin Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve appointments",
    });
  }
}

// ==========================================
// UPDATE APPOINTMENT STATUS (ADMIN)
// ==========================================

export async function updateAdminAppointmentStatus(
  req: Request,
  res: Response
) {
  try {
    const appointmentId = req.params.id;

    if (
      typeof appointmentId !== "string" ||
      !appointmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const validation = updateAppointmentStatusSchema.safeParse(
      req.body
    );

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status",
        errors: validation.error.issues,
      });
    }

    const appointment = await updateAppointmentStatus(
      appointmentId,
      validation.data
    );

    if (
      validation.data.status === "CONFIRMED" ||
      validation.data.status === "CANCELLED"
    ) {
      const emailEvent =
        validation.data.status === "CONFIRMED"
          ? "CONFIRMED"
          : "CANCELLED";

      try {
        await sendAppointmentNotification(
          appointment.id,
          emailEvent
        );
      } catch (emailError) {
        console.error(
          "Appointment status email failed:",
          emailError
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("Update Appointment Status Error:", error);

    if (error instanceof Error) {
      if (error.message === "Appointment not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message.startsWith(
          "Cannot change appointment status"
        )
      ) {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update appointment status",
    });
  }
}

// ==========================================
// GET STAFF APPOINTMENTS
// ==========================================

export async function getMyStaffAppointments(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointments = await getStaffAppointments(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get Staff Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff appointments",
    });
  }
}

// ==========================================
// UPDATE STAFF APPOINTMENT STATUS
// ==========================================

export async function updateMyStaffAppointmentStatus(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const appointmentId = req.params.id;

    if (
      typeof appointmentId !== "string" ||
      !appointmentId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const { status } = req.body;

    if (
      status !== "COMPLETED" &&
      status !== "NO_SHOW"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status",
      });
    }

    const appointment = await updateStaffAppointmentStatus(
      appointmentId,
      req.user.userId,
      status
    );

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      data: appointment,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (message === "Appointment not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (
      message ===
        "Only confirmed appointments can be marked as completed or no-show" ||
      message === "Appointment status could not be updated"
    ) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    console.error("Update Staff Appointment Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update appointment status",
    });
  }
}

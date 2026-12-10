
import { prisma } from "../config/database.js";
import { sendEmail } from "./email.service.js";

type AppointmentEmailEvent =
  | "BOOKED"
  | "CONFIRMED"
  | "CANCELLED"
  | "RESCHEDULED";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

function formatSalonDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

export async function sendAppointmentNotification(
  appointmentId: string,
  event: AppointmentEmailEvent
) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      customer: {
        select: {
          fullName: true,
          email: true,
        },
      },
      service: {
        select: {
          name: true,
          durationMinutes: true,
        },
      },
      staff: {
        include: {
          user: {
            select: {
              fullName: true,
            },
          },
        },
      },
    },
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  const messages = {
    BOOKED: {
      subject: "Appointment Received - Elegance Hair Studio",
      heading: "Your Appointment Has Been Received!",
      message: "We have received your booking request. It is currently pending confirmation.",
    },
    CONFIRMED: {
      subject: "Appointment Confirmed - Elegance Hair Studio",
      heading: "Your Appointment Is Confirmed!",
      message: "Your appointment has been confirmed. We look forward to seeing you!",
    },
    CANCELLED: {
      subject: "Appointment Cancelled - Elegance Hair Studio",
      heading: "Your Appointment Has Been Cancelled",
      message: "Your appointment has been cancelled.",
    },
    RESCHEDULED: {
      subject: "Appointment Rescheduled - Elegance Hair Studio",
      heading: "Your Appointment Has Been Rescheduled!",
      message: "Your appointment time has been updated. Please check the new details below.",
    },
  };

  const content = messages[event];

  const customerName = escapeHtml(appointment.customer.fullName);
  const serviceName = escapeHtml(appointment.service.name);
  const staffName = escapeHtml(appointment.staff.user.fullName);
  const startTime = formatSalonDate(appointment.startTime);
  const endTime = formatSalonDate(appointment.endTime);

  const emailLog = await prisma.emailLog.create({
    data: {
      appointmentId,
      recipient: appointment.customer.email,
      subject: content.subject,
      status: "PENDING",
    },
  });

  try {
    const result = await sendEmail({
      to: appointment.customer.email,
      subject: content.subject,
      text: `${content.heading}\n${content.message}\nService: ${appointment.service.name}\nStaff: ${appointment.staff.user.fullName}\nStart: ${startTime}\nEnd: ${endTime}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
          <h2 style="color: #b08d57;">Elegance Hair Studio</h2>
          <h3>${content.heading}</h3>
          <p>Hello ${customerName},</p>
          <p>${content.message}</p>

          <div style="background: #f8f5ef; padding: 20px; border-radius: 8px;">
            <p><strong>Service:</strong> ${serviceName}</p>
            <p><strong>Staff:</strong> ${staffName}</p>
            <p><strong>Start:</strong> ${startTime}</p>
            <p><strong>End:</strong> ${endTime}</p>
          </div>

          <p>Thank you for choosing Elegance Hair Studio!</p>
        </div>
      `,
    });

    await prisma.emailLog.update({
      where: { id: emailLog.id },
      data: {
        status: "SENT",
        sentAt: new Date(),
      },
    });

    return {
      success: true,
      messageId: result.messageId,
    };
  } catch (error) {
    await prisma.emailLog.update({
      where: { id: emailLog.id },
      data: {
        status: "FAILED",
        errorMessage:
          error instanceof Error ? error.message : "Unknown email error",
      },
    });

    console.error("Appointment email failed:", error);

    return {
      success: false,
      message: "Email could not be sent",
    };
  }
}

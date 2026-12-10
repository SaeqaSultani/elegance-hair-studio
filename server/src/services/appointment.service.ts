
import { prisma } from "../config/database.js";
import type { AvailableSlotsInput } from "../validators/appointment.validator.js";
import type { CreateAppointmentInput } from "../validators/appointment.validator.js";
import type { UpdateAppointmentStatusInput } from "../validators/appointment-status.validator.js";

const SLOT_INTERVAL = 15;

export async function getAvailableSlots(input: AvailableSlotsInput) {
  const { serviceId, date, staffId } = input;

  // 1. Find an active service
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      isActive: true,
    },
  });

  if (!service) {
    throw new Error("Service not found or inactive");
  }

  // 2. Create the selected day's time boundaries in Asia/Kabul
  const dayStart = new Date(`${date}T00:00:00+04:30`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  // 3. Find active staff members who provide this service
  const staffMembers = await prisma.staffProfile.findMany({
    where: {
      isActive: true,
      user: {
        isActive: true,
        role: "STAFF",
      },
      staffServices: {
        some: {
          serviceId,
        },
      },
      ...(staffId ? { id: staffId } : {}),
    },
    include: {
      user: {
        select: {
          fullName: true,
        },
      },
    },
  });

  const now = new Date();
  const dayOfWeek = new Date(`${date}T12:00:00+04:30`).getUTCDay();

  const availableSlots = [];

  // 4. Check each staff member
  for (const staff of staffMembers) {
    const workingHour = await prisma.workingHour.findUnique({
      where: {
        staffId_dayOfWeek: {
          staffId: staff.id,
          dayOfWeek,
        },
      },
    });

    if (!workingHour || !workingHour.isAvailable) {
      continue;
    }

    // 5. Get time offs for the selected date
    const timeOffs = await prisma.timeOff.findMany({
      where: {
        staffId: staff.id,
        startDateTime: { lt: dayEnd },
        endDateTime: { gt: dayStart },
      },
    });

    // 6. Get existing appointments
    const appointments = await prisma.appointment.findMany({
      where: {
        staffId: staff.id,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
        startTime: { lt: dayEnd },
        endTime: { gt: dayStart },
      },
    });

    // 7. Generate slots every 15 minutes
    for (
      let startMinute = workingHour.startMinute;
      startMinute + service.durationMinutes <= workingHour.endMinute;
      startMinute += SLOT_INTERVAL
    ) {
      const endMinute = startMinute + service.durationMinutes;

      // Skip past slots
      const slotStart = new Date(
        dayStart.getTime() + startMinute * 60 * 1000
      );

      const slotEnd = new Date(
        dayStart.getTime() + endMinute * 60 * 1000
      );

      if (slotStart <= now) {
        continue;
      }

      // Skip break time
      if (
        workingHour.breakStartMinute !== null &&
        workingHour.breakEndMinute !== null &&
        startMinute < workingHour.breakEndMinute &&
        endMinute > workingHour.breakStartMinute
      ) {
        continue;
      }

      // Skip time off
      const overlapsTimeOff = timeOffs.some(
        (timeOff) =>
          slotStart < timeOff.endDateTime &&
          slotEnd > timeOff.startDateTime
      );

      if (overlapsTimeOff) {
        continue;
      }

      // Skip existing appointments
      const overlapsAppointment = appointments.some(
        (appointment) =>
          slotStart < appointment.endTime &&
          slotEnd > appointment.startTime
      );

      if (overlapsAppointment) {
        continue;
      }

      availableSlots.push({
        staffId: staff.id,
        staffName: staff.user.fullName,
        startTime: slotStart,
        endTime: slotEnd,
      });
    }
  }

  return availableSlots;
}


const SALON_TIME_ZONE = "Asia/Kabul";

function getSalonDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SALON_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

export async function createAppointment(
  customerId: string,
  input: CreateAppointmentInput
) {
  const startTime = new Date(input.startTime);

  if (startTime <= new Date()) {
    throw new Error("Appointment time must be in the future");
  }

  return prisma.$transaction(async (tx) => {
    // 1. Verify customer
    const customer = await tx.user.findFirst({
      where: {
        id: customerId,
        role: "CUSTOMER",
        isActive: true,
      },
    });

    if (!customer) {
      throw new Error("Active customer account not found");
    }

    // 2. Verify active service
    const service = await tx.service.findFirst({
      where: {
        id: input.serviceId,
        isActive: true,
      },
    });

    if (!service) {
      throw new Error("Service not found or inactive");
    }

    // 3. Verify active staff member
    const staff = await tx.staffProfile.findFirst({
      where: {
        id: input.staffId,
        isActive: true,
        user: {
          isActive: true,
          role: "STAFF",
        },
        staffServices: {
          some: {
            serviceId: input.serviceId,
          },
        },
      },
    });

    if (!staff) {
      throw new Error(
        "Staff member is unavailable for this service"
      );
    }

    // 4. Calculate appointment end time
    const endTime = new Date(
      startTime.getTime() + service.durationMinutes * 60 * 1000
    );

    // 5. Get salon-local date and time
    const localStart = getSalonDateParts(startTime);
    const localEnd = getSalonDateParts(endTime);

    if (localStart.date !== localEnd.date) {
      throw new Error("Appointment must end on the same salon day");
    }

    const startMinute = localStart.hour * 60 + localStart.minute;
    const endMinute = localEnd.hour * 60 + localEnd.minute;

    if (startMinute % SLOT_INTERVAL !== 0) {
      throw new Error("Appointment must start on a 15-minute interval");
    }

    const dayOfWeek = new Date(
      `${localStart.date}T12:00:00Z`
    ).getUTCDay();

    // 6. Check working hours
    const workingHour = await tx.workingHour.findUnique({
      where: {
        staffId_dayOfWeek: {
          staffId: staff.id,
          dayOfWeek,
        },
      },
    });

    if (!workingHour || !workingHour.isAvailable) {
      throw new Error("Staff member is not working on this day");
    }

    if (
      startMinute < workingHour.startMinute ||
      endMinute > workingHour.endMinute
    ) {
      throw new Error("Appointment is outside working hours");
    }

    // 7. Check break time
    if (
      workingHour.breakStartMinute !== null &&
      workingHour.breakEndMinute !== null &&
      startMinute < workingHour.breakEndMinute &&
      endMinute > workingHour.breakStartMinute
    ) {
      throw new Error("Appointment overlaps staff break time");
    }

    // 8. Check time off
    const overlappingTimeOff = await tx.timeOff.findFirst({
      where: {
        staffId: staff.id,
        startDateTime: { lt: endTime },
        endDateTime: { gt: startTime },
      },
    });

    if (overlappingTimeOff) {
      throw new Error("Staff member is unavailable during this time");
    }

    // 9. Check existing appointments
    const overlappingAppointment = await tx.appointment.findFirst({
      where: {
        staffId: staff.id,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (overlappingAppointment) {
      throw new Error("This appointment slot is already booked");
    }

    // 10. Create appointment
    return tx.appointment.create({
      data: {
        customerId,
        staffId: staff.id,
        serviceId: service.id,
        startTime,
        endTime,
        priceAtBooking: service.price,
        customerNotes: input.customerNotes,
        status: "PENDING",
      },
      include: {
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
  });
}


export async function getCustomerAppointments(customerId: string) {
  return prisma.appointment.findMany({
    where: {
      customerId,
    },
    include: {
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
    orderBy: {
      startTime: "desc",
    },
  });
}

export async function cancelCustomerAppointment(
  appointmentId: string,
  customerId: string
) {
  const result = await prisma.appointment.updateMany({
    where: {
      id: appointmentId,
      customerId,
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    data: {
      status: "CANCELLED",
    },
  });

  if (result.count === 0) {
    throw new Error(
      "Appointment not found or cannot be cancelled"
    );
  }

  return prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },
    include: {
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
}


export async function rescheduleCustomerAppointment(
  appointmentId: string,
  customerId: string,
  newStartTime: string
) {
  const startTime = new Date(newStartTime);

  if (Number.isNaN(startTime.getTime())) {
    throw new Error("Invalid appointment date and time");
  }

  if (startTime <= new Date()) {
    throw new Error("Appointment time must be in the future");
  }

  if (
    startTime.getUTCSeconds() !== 0 ||
    startTime.getUTCMilliseconds() !== 0
  ) {
    throw new Error("Appointment must start on a 15-minute interval");
  }

  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findFirst({
      where: {
        id: appointmentId,
        customerId,
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      include: {
        service: true,
        staff: true,
      },
    });

    if (!appointment) {
      throw new Error("Appointment not found or cannot be rescheduled");
    }

    const service = appointment.service;
    const staff = appointment.staff;

    if (!service.isActive || !staff.isActive) {
      throw new Error("Service or staff member is unavailable");
    }

    const endTime = new Date(
      startTime.getTime() + service.durationMinutes * 60 * 1000
    );

    const localStart = getSalonDateParts(startTime);
    const localEnd = getSalonDateParts(endTime);

    if (localStart.date !== localEnd.date) {
      throw new Error("Appointment must end on the same salon day");
    }

    const startMinute = localStart.hour * 60 + localStart.minute;
    const endMinute = localEnd.hour * 60 + localEnd.minute;

    if (startMinute % SLOT_INTERVAL !== 0) {
      throw new Error("Appointment must start on a 15-minute interval");
    }

    const dayOfWeek = new Date(
      `${localStart.date}T12:00:00Z`
    ).getUTCDay();

    const workingHour = await tx.workingHour.findUnique({
      where: {
        staffId_dayOfWeek: {
          staffId: staff.id,
          dayOfWeek,
        },
      },
    });

    if (!workingHour || !workingHour.isAvailable) {
      throw new Error("Staff member is not working on this day");
    }

    if (
      startMinute < workingHour.startMinute ||
      endMinute > workingHour.endMinute
    ) {
      throw new Error("Appointment is outside working hours");
    }

    if (
      workingHour.breakStartMinute !== null &&
      workingHour.breakEndMinute !== null &&
      startMinute < workingHour.breakEndMinute &&
      endMinute > workingHour.breakStartMinute
    ) {
      throw new Error("Appointment overlaps staff break time");
    }

    const overlappingTimeOff = await tx.timeOff.findFirst({
      where: {
        staffId: staff.id,
        startDateTime: { lt: endTime },
        endDateTime: { gt: startTime },
      },
    });

    if (overlappingTimeOff) {
      throw new Error("Staff member is unavailable during this time");
    }

    const overlappingAppointment = await tx.appointment.findFirst({
      where: {
        id: { not: appointmentId },
        staffId: staff.id,
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (overlappingAppointment) {
      throw new Error("This appointment slot is already booked");
    }

    return tx.appointment.update({
      where: { id: appointmentId },
      data: {
        startTime,
        endTime,
      },
      include: {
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
  });
}


export async function getAllAppointments() {
  return prisma.appointment.findMany({
    include: {
      customer: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
        },
      },
      service: {
        select: {
          name: true,
          durationMinutes: true,
          price: true,
        },
      },
      staff: {
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      startTime: "desc",
    },
  });
}

export async function updateAppointmentStatus(
  appointmentId: string,
  input: UpdateAppointmentStatusInput
) {
  const appointment = await prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  const allowedTransitions: Record<string, string[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
    COMPLETED: [],
    CANCELLED: [],
    NO_SHOW: [],
  };

  const allowedStatuses = allowedTransitions[appointment.status];

  if (!allowedStatuses.includes(input.status)) {
    throw new Error(
      `Cannot change appointment status from ${appointment.status} to ${input.status}`
    );
  }

  return prisma.appointment.update({
    where: {
      id: appointmentId,
    },
    data: {
      status: input.status,
    },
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
}

export async function getStaffAppointments(staffUserId: string) {
  return prisma.appointment.findMany({
    where: {
      staff: {
        userId: staffUserId,
      },
    },
    include: {
      customer: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
        },
      },
      service: {
        select: {
          name: true,
          durationMinutes: true,
        },
      },
    },
    orderBy: {
      startTime: "asc",
    },
  });
}


export async function updateStaffAppointmentStatus(
  appointmentId: string,
  staffUserId: string,
  status: "COMPLETED" | "NO_SHOW"
) {
  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      staff: {
        userId: staffUserId,
      },
    },
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (appointment.status !== "CONFIRMED") {
    throw new Error(
      "Only confirmed appointments can be marked as completed or no-show"
    );
  }

  const result = await prisma.appointment.updateMany({
    where: {
      id: appointmentId,
      staff: {
        userId: staffUserId,
      },
      status: "CONFIRMED",
    },
    data: {
      status,
    },
  });

  if (result.count === 0) {
    throw new Error("Appointment status could not be updated");
  }

  return prisma.appointment.findUnique({
    where: {
      id: appointmentId,
    },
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
    },
  });
}

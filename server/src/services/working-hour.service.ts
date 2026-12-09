
import { prisma } from "../config/database.js";

// Get all working hours for a staff member
export async function getStaffWorkingHours(staffId: string) {
  return prisma.workingHour.findMany({
    where: {
      staffId,
    },
    orderBy: {
      dayOfWeek: "asc",
    },
  });
}

// Get working hours for a specific day
export async function getWorkingHourById(id: string) {
  return prisma.workingHour.findUnique({
    where: {
      id,
    },
  });
}

// Create or update working hours for a staff member
export async function saveWorkingHour(
  staffId: string,
  data: {
    dayOfWeek: number;
    startMinute: number;
    endMinute: number;
    breakStartMinute?: number | null;
    breakEndMinute?: number | null;
    isAvailable?: boolean;
  }
) {
  const staff = await prisma.staffProfile.findFirst({
    where: {
      id: staffId,
      isActive: true,
      user: {
        isActive: true,
        role: "STAFF",
      },
    },
  });

  if (!staff) {
    throw new Error("Active staff member not found");
  }

  return prisma.workingHour.upsert({
    where: {
      staffId_dayOfWeek: {
        staffId,
        dayOfWeek: data.dayOfWeek,
      },
    },
    update: {
      startMinute: data.startMinute,
      endMinute: data.endMinute,
      breakStartMinute: data.breakStartMinute,
      breakEndMinute: data.breakEndMinute,
      isAvailable: data.isAvailable ?? true,
    },
    create: {
      staffId,
      dayOfWeek: data.dayOfWeek,
      startMinute: data.startMinute,
      endMinute: data.endMinute,
      breakStartMinute: data.breakStartMinute,
      breakEndMinute: data.breakEndMinute,
      isAvailable: data.isAvailable ?? true,
    },
  });
}

// Delete working hours for a specific day
export async function deleteWorkingHour(id: string) {
  return prisma.workingHour.delete({
    where: {
      id,
    },
  });
}

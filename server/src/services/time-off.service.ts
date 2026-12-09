
import { prisma } from "../config/database.js";
import type { CreateTimeOffInput } from "../validators/time-off.validator.js";

// Get all time off records for a staff member
export async function getStaffTimeOffs(staffId: string) {
  return prisma.timeOff.findMany({
    where: { staffId },
    orderBy: { startDateTime: "asc" },
  });
}

// Get a specific time off record
export async function getTimeOffById(id: string) {
  return prisma.timeOff.findUnique({
    where: { id },
  });
}

// Create a time off record
export async function createTimeOff(
  staffId: string,
  data: CreateTimeOffInput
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

  return prisma.timeOff.create({
    data: {
      staffId,
      startDateTime: new Date(data.startDateTime),
      endDateTime: new Date(data.endDateTime),
      reason: data.reason,
    },
  });
}

// Delete a time off record
export async function deleteTimeOff(id: string) {
  return prisma.timeOff.delete({
    where: { id },
  });
}

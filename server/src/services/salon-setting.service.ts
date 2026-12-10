
import { prisma } from "../config/database.js";
import type { UpdateSalonSettingInput } from "../validators/salon-setting.validator.js";

// Get salon settings.
// If settings do not exist, create default settings.
export async function getSalonSettings() {
  return prisma.salonSetting.upsert({
    where: {
      id: "default",
    },
    create: {
      id: "default",
    },
    update: {},
  });
}

// Update salon settings.
export async function updateSalonSettings(
  data: UpdateSalonSettingInput
) {
  return prisma.salonSetting.upsert({
    where: {
      id: "default",
    },
    create: {
      id: "default",
      ...data,
    },
    update: data,
  });
}

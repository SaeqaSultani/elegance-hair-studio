
import { prisma } from "../config/database.js";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "../validators/service.validator.js";

export async function getAllServices() {
  return prisma.service.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getAllAdminServices() {
  return prisma.service.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getServiceById(id: string) {
  return prisma.service.findUnique({
    where: { id },
  });
}

export async function createService(data: CreateServiceInput) {
  return prisma.service.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      durationMinutes: data.durationMinutes,
      imageUrl: data.imageUrl,
    },
  });
}

export async function updateService(
  id: string,
  data: UpdateServiceInput
) {
  return prisma.service.update({
    where: { id },
    data,
  });
}

// Deactivate Service
export async function deactivateService(id: string) {
  return prisma.service.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
}

// Activate Service
export async function activateService(id: string) {
  return prisma.service.update({
    where: { id },
    data: {
      isActive: true,
    },
  });
}


import { prisma } from "../config/database.js";

// Get all customers (active and inactive)
export async function getAllCustomers() {
  return prisma.user.findMany({
    where: {
      role: "CUSTOMER",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get customer by ID
export async function getCustomerById(id: string) {
  return prisma.user.findFirst({
    where: {
      id,
      role: "CUSTOMER",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

// Deactivate customer
export async function deactivateCustomer(id: string) {
  return prisma.user.update({
    where: {
      id,
      role: "CUSTOMER",
    },
    data: {
      isActive: false,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      isActive: true,
    },
  });
}

// Activate customer
export async function activateCustomer(id: string) {
  return prisma.user.update({
    where: {
      id,
      role: "CUSTOMER",
    },
    data: {
      isActive: true,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      isActive: true,
    },
  });
}

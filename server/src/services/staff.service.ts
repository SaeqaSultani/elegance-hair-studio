
import bcrypt from "bcryptjs";
import { prisma } from "../config/database.js";

import type {
  CreateStaffInput,
  UpdateStaffInput,
  AssignServicesInput,
} from "../validators/staff.validator.js";

// Get all active staff members
export async function getAllStaff() {
  return prisma.staffProfile.findMany({
    where: {
      isActive: true,
      user: {
        isActive: true,
        role: "STAFF",
      },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      staffServices: {
        where: {
          service: {
            isActive: true,
          },
        },
        include: {
          service: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getAllAdminStaff() {
  return prisma.staffProfile.findMany({
    where: {
      user: {
        role: "STAFF",
      },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          isActive: true,
        },
      },
      staffServices: {
        include: {
          service: {
            select: {
              id: true,
              name: true,
              isActive: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get one active staff member by ID
export async function getStaffById(id: string) {
  return prisma.staffProfile.findFirst({
    where: {
      id,
      isActive: true,
      user: {
        isActive: true,
        role: "STAFF",
      },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      staffServices: {
        where: {
          service: {
            isActive: true,
          },
        },
        include: {
          service: true,
        },
      },
    },
  });
}

// Create staff account and profile

export async function createStaff(data: CreateStaffInput) {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  return prisma.$transaction(async (tx) => {
    // Validate that all selected services exist and are active
    const services = await tx.service.findMany({
      where: {
        id: {
          in: data.serviceIds,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (services.length !== data.serviceIds.length) {
      throw new Error(
        "One or more services are invalid or inactive"
      );
    }

    // Create staff user account
    const user = await tx.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        phone: data.phone,
        role: "STAFF",
      },
    });

    // Create staff profile and assign services
    const staffProfile = await tx.staffProfile.create({
      data: {
        userId: user.id,
        bio: data.bio,
        profileImage: data.profileImage,
        staffServices: {
          create: data.serviceIds.map((serviceId) => ({
            service: {
              connect: {
                id: serviceId,
              },
            },
          })),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
        staffServices: {
          include: {
            service: true,
          },
        },
      },
    });

    return staffProfile;
  });
}


// Update staff information and account status

export async function updateStaff(
  id: string,
  data: UpdateStaffInput
) {
  return prisma.$transaction(async (tx) => {
    // 1. Find existing staff member
    const existingStaff = await tx.staffProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            isActive: true,
            role: true,
          },
        },
      },
    });

    if (!existingStaff) {
      throw new Error("Staff member not found");
    }

    // 2. Validate service assignments when provided
    if (data.serviceIds !== undefined) {
      if (
        !existingStaff.isActive ||
        !existingStaff.user.isActive ||
        existingStaff.user.role !== "STAFF"
      ) {
        throw new Error("Active staff member not found");
      }

      const services = await tx.service.findMany({
        where: {
          id: {
            in: data.serviceIds,
          },
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (services.length !== data.serviceIds.length) {
        throw new Error(
          "One or more services are invalid or inactive"
        );
      }
    }

    // 3. Update staff profile
    await tx.staffProfile.update({
      where: { id },
      data: {
        ...(data.bio !== undefined && {
          bio: data.bio,
        }),
        ...(data.profileImage !== undefined && {
          profileImage: data.profileImage,
        }),
        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },
    });

    // 4. Update user account
    await tx.user.update({
      where: {
        id: existingStaff.userId,
      },
      data: {
        ...(data.fullName !== undefined && {
          fullName: data.fullName,
        }),
        ...(data.phone !== undefined && {
          phone: data.phone,
        }),
        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },
    });

    // 5. Replace service assignments
    if (data.serviceIds !== undefined) {
      await tx.staffService.deleteMany({
        where: {
          staffId: id,
        },
      });

      await tx.staffService.createMany({
        data: data.serviceIds.map((serviceId) => ({
          staffId: id,
          serviceId,
        })),
      });
    }

    // 6. Return updated staff with services
    return tx.staffProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
        staffServices: {
          include: {
            service: true,
          },
        },
      },
    });
  });
}


// Deactivate staff member
export async function deactivateStaff(id: string) {
  return prisma.$transaction(async (tx) => {
    const staff = await tx.staffProfile.update({
      where: { id },
      data: {
        isActive: false,
      },
    });

    await tx.user.update({
      where: {
        id: staff.userId,
      },
      data: {
        isActive: false,
      },
    });

    return staff;
  });
}

// Assign services to staff
export async function assignServicesToStaff(
  staffId: string,
  data: AssignServicesInput
) {
  // Prevent duplicate service IDs
  const uniqueServiceIds = [...new Set(data.serviceIds)];

  if (uniqueServiceIds.length !== data.serviceIds.length) {
    throw new Error("Duplicate service IDs are not allowed");
  }

  return prisma.$transaction(async (tx) => {
    // Check staff profile
    const staff = await tx.staffProfile.findUnique({
      where: {
        id: staffId,
      },
    });

    if (!staff || !staff.isActive) {
      throw new Error("Active staff member not found");
    }

    // Check staff user account
    const activeUser = await tx.user.findFirst({
      where: {
        id: staff.userId,
        isActive: true,
        role: "STAFF",
      },
    });

    if (!activeUser) {
      throw new Error("Active staff member not found");
    }

    // Validate active services
    const services = await tx.service.findMany({
      where: {
        id: {
          in: uniqueServiceIds,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (services.length !== uniqueServiceIds.length) {
      throw new Error(
        "One or more services are invalid or inactive"
      );
    }

    // Remove previous service assignments
    await tx.staffService.deleteMany({
      where: {
        staffId,
      },
    });

    // Assign new services
    if (uniqueServiceIds.length > 0) {
      await tx.staffService.createMany({
        data: uniqueServiceIds.map((serviceId) => ({
          staffId,
          serviceId,
        })),
      });
    }

    // Return assigned services
    return tx.staffService.findMany({
      where: {
        staffId,
      },
      include: {
        service: true,
      },
    });
  });
}


// Get logged-in staff member's own profile
export async function getMyStaffProfile(userId: string) {
  return prisma.staffProfile.findFirst({
    where: {
      userId,
      isActive: true,
      user: {
        isActive: true,
        role: "STAFF",
      },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
        },
      },
      staffServices: {
        where: {
          service: {
            isActive: true,
          },
        },
        include: {
          service: true,
        },
      },
    },
  });
}

// Update logged-in staff member's own profile
export async function updateMyStaffProfile(
  userId: string,
  data: {
    fullName?: string;
    phone?: string | null;
    bio?: string | null;
  }
) {
  return prisma.$transaction(async (tx) => {
    const staff = await tx.staffProfile.findFirst({
      where: {
        userId,
        isActive: true,
        user: {
          isActive: true,
          role: "STAFF",
        },
      },
    });

    if (!staff) {
      throw new Error("Staff profile not found or inactive");
    }

    await tx.user.update({
      where: { id: userId },
      data: {
        ...(data.fullName !== undefined && {
          fullName: data.fullName,
        }),
        ...(data.phone !== undefined && {
          phone: data.phone,
        }),
      },
    });

    await tx.staffProfile.update({
      where: { id: staff.id },
      data: {
        ...(data.bio !== undefined && {
          bio: data.bio,
        }),
      },
    });

    return tx.staffProfile.findUnique({
      where: { id: staff.id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
        staffServices: {
          where: {
            service: {
              isActive: true,
            },
          },
          include: {
            service: true,
          },
        },
      },
    });
  });
}


import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Stylist } from "../components/home/types";
import type {
  CreateAdminStaffPayload,
  ManagedStaff,
  UpdateAdminStaffPayload,
} from "../types/staff";

export async function getStaff(): Promise<Stylist[]> {
  const response = await api.get<unknown>("/staff");

  const data = unwrapApiData<unknown>(response.data);

  if (!Array.isArray(data)) {
    throw new Error("Invalid staff response");
  }

  return data as Stylist[];
}

type AdminStaffResponse = {
  success: boolean;
  count: number;
  data: ManagedStaff[];
};

type AdminStaffActionResponse = {
  success: boolean;
  message: string;
};

export async function getAdminStaff(): Promise<ManagedStaff[]> {
  const response = await api.get<AdminStaffResponse>("/staff/admin");

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid admin staff response");
  }

  return response.data.data;
}

export async function createAdminStaff(
  payload: CreateAdminStaffPayload
): Promise<void> {
  const response = await api.post<AdminStaffActionResponse>(
    "/staff",
    payload
  );

  if (!response.data.success) {
    throw new Error("Failed to create staff member");
  }
}

export async function updateAdminStaff(
  staffId: string,
  payload: UpdateAdminStaffPayload
): Promise<void> {
  const response = await api.put<AdminStaffActionResponse>(
    `/staff/${staffId}`,
    payload
  );

  if (!response.data.success) {
    throw new Error("Failed to update staff member");
  }
}

export async function setAdminStaffActive(
  staffId: string,
  isActive: boolean
): Promise<void> {
  const response = isActive
    ? await api.put<AdminStaffActionResponse>(`/staff/${staffId}`, {
        isActive: true,
      })
    : await api.patch<AdminStaffActionResponse>(
        `/staff/${staffId}/deactivate`
      );

  if (!response.data.success) {
    throw new Error(
      `Failed to ${isActive ? "activate" : "deactivate"} staff member`
    );
  }
}

export async function assignAdminStaffServices(
  staffId: string,
  serviceIds: string[]
): Promise<void> {
  const response = await api.put<AdminStaffActionResponse>(
    `/staff/${staffId}/services`,
    { serviceIds }
  );

  if (!response.data.success) {
    throw new Error("Failed to assign services to staff member");
  }
}


export type StaffProfile = {
  id: string;
  userId: string;
  bio: string | null;
  profileImage: string | null;
  isActive: boolean;

  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: "STAFF";
    isActive: boolean;
  };

  staffServices: {
    staffId: string;
    serviceId: string;
    service: {
      id: string;
      name: string;
      description: string | null;
      price: string | number;
      durationMinutes: number;
      imageUrl: string | null;
      isActive: boolean;
    };
  }[];
};

export type UpdateMyStaffProfilePayload = {
  fullName?: string;
  phone?: string | null;
  bio?: string | null;
};


export async function getMyStaffProfile(): Promise<StaffProfile> {
  const response = await api.get<unknown>("/staff/me/profile");

  return unwrapApiData<StaffProfile>(response.data);
}


export async function updateMyStaffProfile(
  payload: UpdateMyStaffProfilePayload
): Promise<StaffProfile> {
  const response = await api.patch<unknown>(
    "/staff/me/profile",
    payload
  );

  return unwrapApiData<StaffProfile>(response.data);
}

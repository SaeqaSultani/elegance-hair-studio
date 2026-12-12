
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Stylist } from "../components/home/types";

export async function getStaff(): Promise<Stylist[]> {
  const response = await api.get<unknown>("/staff");

  const data = unwrapApiData<unknown>(response.data);

  if (!Array.isArray(data)) {
    throw new Error("Invalid staff response");
  }

  return data as Stylist[];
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

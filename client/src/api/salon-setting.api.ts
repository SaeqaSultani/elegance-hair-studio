
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Settings } from "../components/home/types";

export type UpdateSalonSettingsPayload = {
  salonName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  timezone: string;
  currency: string;
  cancellationPolicy: string | null;
};

type SettingsUpdateResponse = {
  success: boolean;
  message: string;
  data: Settings;
};

export async function getSalonSettings(): Promise<Settings> {
  const response = await api.get<unknown>("/salon-settings");

  const data = unwrapApiData<unknown>(response.data);

  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Invalid salon settings response");
  }

  return data as Settings;
}

export async function updateSalonSettings(
  payload: UpdateSalonSettingsPayload
): Promise<Settings> {
  const response = await api.put<SettingsUpdateResponse>(
    "/salon-settings",
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Failed to update salon settings");
  }

  return response.data.data;
}

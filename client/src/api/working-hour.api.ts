import api from "./axios";
import type {
  SaveWorkingHourPayload,
  WorkingHour,
} from "../types/staff-schedule";

type WorkingHoursResponse = {
  success: boolean;
  data: WorkingHour[];
};

type WorkingHourResponse = {
  success: boolean;
  message?: string;
  data: WorkingHour;
};

export async function getStaffWorkingHours(
  staffId: string
): Promise<WorkingHour[]> {
  const response = await api.get<WorkingHoursResponse>(
    `/working-hours/staff/${staffId}`
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid working hours response");
  }

  return response.data.data;
}

export async function saveStaffWorkingHour(
  staffId: string,
  payload: SaveWorkingHourPayload
): Promise<WorkingHour> {
  const response = await api.put<WorkingHourResponse>(
    `/working-hours/staff/${staffId}`,
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to save working hours");
  }

  return response.data.data;
}

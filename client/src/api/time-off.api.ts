import api from "./axios";
import type {
  CreateTimeOffPayload,
  TimeOffRecord,
} from "../types/staff-schedule";

type TimeOffListResponse = {
  success: boolean;
  data: TimeOffRecord[];
};

type TimeOffResponse = {
  success: boolean;
  message?: string;
  data: TimeOffRecord;
};

type TimeOffActionResponse = {
  success: boolean;
  message?: string;
};

export async function getStaffTimeOffs(
  staffId: string
): Promise<TimeOffRecord[]> {
  const response = await api.get<TimeOffListResponse>(
    `/time-offs/staff/${staffId}`
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid time off response");
  }

  return response.data.data;
}

export async function createStaffTimeOff(
  staffId: string,
  payload: CreateTimeOffPayload
): Promise<TimeOffRecord> {
  const response = await api.post<TimeOffResponse>(
    `/time-offs/staff/${staffId}`,
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Failed to create time off");
  }

  return response.data.data;
}

export async function deleteStaffTimeOff(id: string): Promise<void> {
  const response = await api.delete<TimeOffActionResponse>(`/time-offs/${id}`);

  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to delete time off");
  }
}

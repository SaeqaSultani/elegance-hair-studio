export type WorkingHour = {
  id: string;
  staffId: string;
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
  breakStartMinute: number | null;
  breakEndMinute: number | null;
  isAvailable: boolean;
};

export type SaveWorkingHourPayload = {
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
  breakStartMinute: number | null;
  breakEndMinute: number | null;
  isAvailable: boolean;
};

export type TimeOffRecord = {
  id: string;
  staffId: string;
  startDateTime: string;
  endDateTime: string;
  reason: string | null;
};

export type CreateTimeOffPayload = {
  startDateTime: string;
  endDateTime: string;
  reason?: string;
};


import api from "./axios";

import type {
  Appointment,
  AdminAppointment,
  AdminAppointmentStatus,
  AvailableSlot,
  CreateAppointmentPayload,
  StaffAppointment,
} from "../types/appointment";

// Response Types
type AppointmentsResponse = {
  success: boolean;
  count: number;
  data: Appointment[];
};

type AppointmentActionResponse = {
  success: boolean;
  message: string;
  data: Appointment;
};

type AvailableSlotsResponse = {
  success: boolean;
  count: number;
  data: AvailableSlot[];
};


type StaffAppointmentsResponse = {
  success: boolean;
  count: number;
  data: StaffAppointment[];
};

type StaffAppointmentActionResponse = {
  success: boolean;
  message: string;
  data: StaffAppointment;
};

type AdminAppointmentsResponse = {
  success: boolean;
  count: number;
  data: AdminAppointment[];
};

type AdminAppointmentActionResponse = {
  success: boolean;
  message: string;
};

// Get Customer Appointments
export async function getMyAppointments(): Promise<Appointment[]> {
  const response = await api.get<AppointmentsResponse>(
    "/appointments/my-appointments"
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid appointments response");
  }

  return response.data.data;
}

// Create Appointment
export async function createAppointment(
  payload: CreateAppointmentPayload
): Promise<Appointment> {
  const response = await api.post<AppointmentActionResponse>(
    "/appointments",
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Failed to create appointment");
  }

  return response.data.data;
}

// Cancel Appointment
export async function cancelAppointment(
  appointmentId: string
): Promise<Appointment> {
  const response = await api.patch<AppointmentActionResponse>(
    `/appointments/${appointmentId}/cancel`
  );

  return response.data.data;
}

// Reschedule Appointment
export async function rescheduleAppointment(
  appointmentId: string,
  startTime: string
): Promise<Appointment> {
  const response = await api.patch<AppointmentActionResponse>(
    `/appointments/${appointmentId}/reschedule`,
    { startTime }
  );

  return response.data.data;
}

// Get Available Slots
export async function getAvailableSlots(params: {
  serviceId: string;
  date: string;
  staffId?: string;
}): Promise<AvailableSlot[]> {
  const response = await api.get<AvailableSlotsResponse>(
    "/appointments/available-slots",
    { params }
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid available slots response");
  }

  return response.data.data;
}


// Get Staff Appointments
export async function getMyStaffAppointments(): Promise<StaffAppointment[]> {
  const response = await api.get<StaffAppointmentsResponse>(
    "/appointments/staff/my-appointments"
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid staff appointments response");
  }

  return response.data.data;
}

// Update Staff Appointment Status
export async function updateStaffAppointmentStatus(
  appointmentId: string,
  status: "COMPLETED" | "NO_SHOW"
): Promise<StaffAppointment> {
  const response = await api.patch<StaffAppointmentActionResponse>(
    `/appointments/staff/${appointmentId}/status`,
    { status }
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Failed to update appointment status");
  }

  return response.data.data;
}

export async function getAdminAppointments(): Promise<AdminAppointment[]> {
  const response = await api.get<AdminAppointmentsResponse>(
    "/appointments/admin"
  );

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid admin appointments response");
  }

  return response.data.data;
}

export async function updateAdminAppointmentStatus(
  appointmentId: string,
  status: AdminAppointmentStatus
): Promise<void> {
  const response = await api.patch<AdminAppointmentActionResponse>(
    `/appointments/admin/${appointmentId}/status`,
    { status }
  );

  if (!response.data.success) {
    throw new Error("Failed to update appointment status");
  }
}
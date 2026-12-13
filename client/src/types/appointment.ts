
export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type AdminAppointmentStatus = Exclude<
  AppointmentStatus,
  "PENDING"
>;

export type Appointment = {
  id: string;
  customerId: string;
  staffId: string;
  serviceId: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  priceAtBooking: string | number;
  customerNotes?: string | null;

  service: {
    name: string;
    durationMinutes: number;
  };

  staff: {
    id: string;
    bio: string | null;
    profileImage: string | null;
    user: {
      fullName: string;
    };
  };
};

export type AvailableSlot = {
  staffId: string;
  staffName: string;
  startTime: string;
  endTime: string;
};

export type CreateAppointmentPayload = {
  serviceId: string;
  staffId: string;
  startTime: string;
  customerNotes?: string;
};

export type StaffAppointment = {
  id: string;
  customerId: string;
  staffId: string;
  serviceId: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  priceAtBooking: string | number;
  customerNotes?: string | null;

  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };

  service: {
    name: string;
    durationMinutes: number;
  };
};

export type AdminAppointment = {
  id: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  priceAtBooking: string | number;
  customerNotes?: string | null;
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  service: {
    name: string;
    durationMinutes: number;
  };
  staff: {
    id: string;
    user: {
      fullName: string;
      email: string;
    };
  };
};
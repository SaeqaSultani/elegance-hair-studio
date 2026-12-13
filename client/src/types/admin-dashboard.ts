export type AdminAppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type AdminDashboardStats = {
  timeZone: string;
  overview: {
    totalCustomers: number;
    activeCustomers: number;
    totalStaff: number;
    activeStaff: number;
    totalServices: number;
    activeServices: number;
    totalAppointments: number;
  };
  appointments: {
    today: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    noShow: number;
  };
  revenue: {
    currency: string;
    today: number;
    month: number;
    total: number;
  };
  recentAppointments: {
    id: string;
    customerName: string;
    customerEmail: string;
    serviceName: string;
    staffName: string;
    startTime: string;
    endTime: string;
    status: AdminAppointmentStatus;
    priceAtBooking: number;
  }[];
};

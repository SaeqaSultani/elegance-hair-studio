import { prisma } from "../config/database.js";

const DEFAULT_TIME_ZONE = "Asia/Kabul";

type DateParts = {
  year: number;
  month: number;
  day: number;
};

function getDateParts(date: Date, timeZone: string): DateParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const getPart = (type: "year" | "month" | "day") => {
    const value = parts.find((part) => part.type === type)?.value;
    if (!value) {
      throw new Error(`Unable to determine ${type} in ${timeZone}`);
    }
    return Number(value);
  };

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  };
}

function getTimeZoneOffset(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (type: string) => {
    const value = parts.find((part) => part.type === type)?.value;
    if (!value) {
      throw new Error(`Unable to determine ${type} in ${timeZone}`);
    }
    return Number(value);
  };

  const localTimeAsUtc = Date.UTC(
    getPart("year"),
    getPart("month") - 1,
    getPart("day"),
    getPart("hour"),
    getPart("minute"),
    getPart("second")
  );
  const wholeSecondTimestamp = Math.floor(date.getTime() / 1000) * 1000;

  return localTimeAsUtc - wholeSecondTimestamp;
}

function getUtcStartOfDay(
  date: DateParts,
  timeZone: string
): Date {
  const localMidnightAsUtc = Date.UTC(
    date.year,
    date.month - 1,
    date.day
  );
  const offset = getTimeZoneOffset(
    new Date(localMidnightAsUtc),
    timeZone
  );

  return new Date(localMidnightAsUtc - offset);
}

function sumAsNumber(value: { toString(): string } | null): number {
  const amount = Number(value?.toString() ?? 0);
  if (!Number.isFinite(amount)) {
    throw new Error("Unable to convert appointment revenue to a number");
  }
  return amount;
}

export async function getAdminDashboardStats() {
  const settings = await prisma.salonSetting.findUnique({
    where: { id: "default" },
    select: { currency: true, timezone: true },
  });
  const timeZone = settings?.timezone || DEFAULT_TIME_ZONE;
  const now = new Date();
  const localToday = getDateParts(now, timeZone);
  const todayStart = getUtcStartOfDay(localToday, timeZone);
  const tomorrowDate = new Date(
    Date.UTC(localToday.year, localToday.month - 1, localToday.day + 1)
  );
  const tomorrowStart = getUtcStartOfDay(
    {
      year: tomorrowDate.getUTCFullYear(),
      month: tomorrowDate.getUTCMonth() + 1,
      day: tomorrowDate.getUTCDate(),
    },
    timeZone
  );
  const monthStart = getUtcStartOfDay(
    { year: localToday.year, month: localToday.month, day: 1 },
    timeZone
  );
  const nextMonthDate = new Date(
    Date.UTC(localToday.year, localToday.month, 1)
  );
  const nextMonthStart = getUtcStartOfDay(
    {
      year: nextMonthDate.getUTCFullYear(),
      month: nextMonthDate.getUTCMonth() + 1,
      day: nextMonthDate.getUTCDate(),
    },
    timeZone
  );

  const [
    totalCustomers,
    activeCustomers,
    totalStaff,
    activeStaff,
    totalServices,
    activeServices,
    totalAppointments,
    todayAppointments,
    appointmentStatuses,
    todayRevenue,
    monthRevenue,
    totalRevenue,
    recentAppointments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({
      where: { role: "CUSTOMER", isActive: true },
    }),
    prisma.user.count({ where: { role: "STAFF" } }),
    prisma.user.count({
      where: {
        role: "STAFF",
        isActive: true,
        staffProfile: { is: { isActive: true } },
      },
    }),
    prisma.service.count(),
    prisma.service.count({ where: { isActive: true } }),
    prisma.appointment.count(),
    prisma.appointment.count({
      where: { startTime: { gte: todayStart, lt: tomorrowStart } },
    }),
    prisma.appointment.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.appointment.aggregate({
      where: {
        status: "COMPLETED",
        startTime: { gte: todayStart, lt: tomorrowStart },
      },
      _sum: { priceAtBooking: true },
    }),
    prisma.appointment.aggregate({
      where: {
        status: "COMPLETED",
        startTime: { gte: monthStart, lt: nextMonthStart },
      },
      _sum: { priceAtBooking: true },
    }),
    prisma.appointment.aggregate({
      where: { status: "COMPLETED" },
      _sum: { priceAtBooking: true },
    }),
    prisma.appointment.findMany({
      take: 5,
      orderBy: { startTime: "desc" },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        status: true,
        priceAtBooking: true,
        customer: {
          select: { fullName: true, email: true },
        },
        service: {
          select: { name: true },
        },
        staff: {
          select: {
            user: {
              select: { fullName: true },
            },
          },
        },
      },
    }),
  ]);

  const statusCounts = Object.fromEntries(
    appointmentStatuses.map(({ status, _count }) => [
      status,
      _count._all,
    ])
  );

  return {
    timeZone,
    overview: {
      totalCustomers,
      activeCustomers,
      totalStaff,
      activeStaff,
      totalServices,
      activeServices,
      totalAppointments,
    },
    appointments: {
      today: todayAppointments,
      pending: statusCounts.PENDING ?? 0,
      confirmed: statusCounts.CONFIRMED ?? 0,
      completed: statusCounts.COMPLETED ?? 0,
      cancelled: statusCounts.CANCELLED ?? 0,
      noShow: statusCounts.NO_SHOW ?? 0,
    },
    revenue: {
      currency: settings?.currency || "USD",
      today: sumAsNumber(todayRevenue._sum.priceAtBooking),
      month: sumAsNumber(monthRevenue._sum.priceAtBooking),
      total: sumAsNumber(totalRevenue._sum.priceAtBooking),
    },
    recentAppointments: recentAppointments.map((appointment) => ({
      id: appointment.id,
      customerName: appointment.customer.fullName,
      customerEmail: appointment.customer.email,
      serviceName: appointment.service.name,
      staffName: appointment.staff.user.fullName,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      priceAtBooking: sumAsNumber(appointment.priceAtBooking),
    })),
  };
}

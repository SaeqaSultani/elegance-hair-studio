import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  RefreshCw,
  Scissors,
  UserRound,
  UsersRound,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import { useAuth } from "../../context/AuthContext";
import type {
  AdminAppointmentStatus,
  AdminDashboardStats,
} from "../../types/admin-dashboard";

type DashboardData = AdminDashboardStats;

const statusStyles: Record<AdminAppointmentStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-stone-200 bg-stone-100 text-stone-600",
  CANCELLED: "border-red-200 bg-red-50 text-red-600",
  NO_SHOW: "border-orange-200 bg-orange-50 text-orange-700",
};

const statusLabels: Record<AdminAppointmentStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString("en-US")} ${currency}`;
  }
}

function StatusBadge({ status }: { status: AdminAppointmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  loading,
}: {
  title: string;
  value: number | undefined;
  detail?: string;
  icon: LucideIcon;
  loading: boolean;
}) {
  return (
    <article className="border border-black/10 bg-white p-5 transition hover:border-[#C6A15B]/60 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-gray-500">{title}</p>
        <Icon size={19} className="shrink-0 text-[#B18A49]" aria-hidden="true" />
      </div>
      {loading ? (
        <div className="mt-5 h-8 w-20 animate-pulse bg-[#F1EEE8]" />
      ) : (
        <p className="mt-4 font-display text-3xl text-[#171717]">
          {value?.toLocaleString("en-US") ?? "—"}
        </p>
      )}
      <p className="mt-2 min-h-4 text-[11px] text-gray-500">
        {loading ? " " : detail}
      </p>
    </article>
  );
}

function RevenueCard({
  label,
  amount,
  currency,
  loading,
  icon: Icon,
}: {
  label: string;
  amount: number | undefined;
  currency: string;
  loading: boolean;
  icon: LucideIcon;
}) {
  return (
    <article className="flex min-w-0 items-start justify-between gap-3 border border-white/15 bg-white/5 p-5 sm:p-6">
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
          {label}
        </p>
        {loading ? (
          <div className="mt-4 h-8 w-28 animate-pulse bg-white/10" />
        ) : (
          <p className="mt-3 break-words font-display text-2xl sm:text-3xl">
            {amount === undefined ? "—" : formatCurrency(amount, currency)}
          </p>
        )}
      </div>
      <Icon size={19} className="mt-1 shrink-0 text-[#D7BC83]" aria-hidden="true" />
    </article>
  );
}

function AppointmentDateTime({
  startTime,
  endTime,
  timeZone,
}: {
  startTime: string;
  endTime: string;
  timeZone: string;
}) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const date = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone,
  }).format(start);
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  });

  return (
    <div className="whitespace-nowrap">
      <p>{date}</p>
      <p className="mt-1 text-[11px] text-gray-500">
        {timeFormatter.format(start)} – {timeFormatter.format(end)}
      </p>
    </div>
  );
}

function RecentAppointments({
  data,
  isLoading,
  isError,
}: {
  data: DashboardData | undefined;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5" aria-label="Loading recent appointments">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse bg-[#F1EEE8]"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="px-6 py-8 text-center text-sm text-gray-500">
        Recent appointments could not be loaded.
      </p>
    );
  }

  if (!data?.recentAppointments.length) {
    return (
      <div className="px-6 py-12 text-center">
        <CalendarDays
          size={34}
          className="mx-auto text-[#C6A15B]"
          aria-hidden="true"
        />
        <h3 className="mt-4 font-display text-2xl">
          No appointments yet
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          New bookings will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead className="border-y border-black/10 bg-[#FAF8F4] text-[10px] uppercase tracking-wider text-gray-500">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">Customer</th>
            <th scope="col" className="px-5 py-3 font-medium">Service</th>
            <th scope="col" className="px-5 py-3 font-medium">Staff</th>
            <th scope="col" className="px-5 py-3 font-medium">Date &amp; time</th>
            <th scope="col" className="px-5 py-3 font-medium">Price</th>
            <th scope="col" className="px-5 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/5">
          {data.recentAppointments.map((appointment) => (
            <tr key={appointment.id} className="transition hover:bg-[#FAF8F4]">
              <td className="px-5 py-4">
                <p className="font-medium text-[#171717]">
                  {appointment.customerName}
                </p>
                <p className="mt-1 text-[11px] text-gray-500">
                  {appointment.customerEmail}
                </p>
              </td>
              <td className="px-5 py-4">{appointment.serviceName}</td>
              <td className="px-5 py-4">{appointment.staffName}</td>
              <td className="px-5 py-4">
                <AppointmentDateTime
                  startTime={appointment.startTime}
                  endTime={appointment.endTime}
                  timeZone={data.timeZone}
                />
              </td>
              <td className="whitespace-nowrap px-5 py-4 font-medium">
                {formatCurrency(
                  appointment.priceAtBooking,
                  data.revenue.currency
                )}
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={appointment.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminDashboard() {
  const { user } = useAuth();
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAdminDashboard();

  const overviewCards = [
    {
      title: "Total Customers",
      value: data?.overview.totalCustomers,
      detail: data
        ? `${data.overview.activeCustomers.toLocaleString("en-US")} active`
        : "",
      icon: UsersRound,
    },
    {
      title: "Total Staff",
      value: data?.overview.totalStaff,
      detail: data
        ? `${data.overview.activeStaff.toLocaleString("en-US")} active`
        : "",
      icon: UserRound,
    },
    {
      title: "Total Services",
      value: data?.overview.totalServices,
      detail: data
        ? `${data.overview.activeServices.toLocaleString("en-US")} active`
        : "",
      icon: Scissors,
    },
    {
      title: "Total Appointments",
      value: data?.overview.totalAppointments,
      detail: "All bookings",
      icon: CalendarDays,
    },
    {
      title: "Today's Appointments",
      value: data?.appointments.today,
      detail: data?.timeZone ? `Salon time · ${data.timeZone}` : "",
      icon: CalendarCheck,
    },
    {
      title: "Pending Appointments",
      value: data?.appointments.pending,
      detail: "Awaiting confirmation",
      icon: Clock3,
    },
  ];

  const appointmentStatuses = [
    {
      label: "Pending",
      count: data?.appointments.pending,
      icon: Clock3,
      color: "text-amber-700 bg-amber-50",
    },
    {
      label: "Confirmed",
      count: data?.appointments.confirmed,
      icon: CalendarCheck,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Completed",
      count: data?.appointments.completed,
      icon: CheckCircle2,
      color: "text-stone-600 bg-stone-100",
    },
    {
      label: "Cancelled",
      count: data?.appointments.cancelled,
      icon: XCircle,
      color: "text-red-600 bg-red-50",
    },
    {
      label: "No Show",
      count: data?.appointments.noShow,
      icon: UserRound,
      color: "text-orange-700 bg-orange-50",
    },
  ];

  return (
    <main className="min-w-0">
          <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
                Studio Overview
              </p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl">
                Good day,{" "}
                <span className="italic text-[#927342]">
                  {user?.fullName?.split(" ")[0] || "Admin"}
                </span>
              </h1>
              <p className="mt-3 text-sm text-gray-500">
                Here is what is happening at your salon.
              </p>
            </div>
            {data && (
              <p className="text-[10px] text-gray-500">
                Times shown in {data.timeZone}
              </p>
            )}
          </section>

          {isError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-red-200 bg-white p-5"
            >
              <div>
                <p className="text-sm font-medium text-red-700">
                  Unable to load dashboard statistics.
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Check your connection and try again.
                </p>
              </div>
              <button
                onClick={() => void refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs font-medium transition hover:bg-[#F7F3ED] disabled:opacity-50"
              >
                <RefreshCw size={14} aria-hidden="true" />
                {isFetching ? "Retrying..." : "Try again"}
              </button>
            </div>
          )}

          <section
            aria-label="Salon overview statistics"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
          >
            {overviewCards.map((card) => (
              <StatCard
                key={card.title}
                {...card}
                loading={isLoading}
              />
            ))}
          </section>

          <section className="mt-8 bg-[#1D1D1B] p-5 text-white sm:p-7">
            <div className="mb-5">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#D7BC83]">
                Completed appointments · {data?.revenue.currency ?? "—"}
              </p>
              <h2 className="mt-2 font-display text-3xl">Revenue Overview</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <RevenueCard
                label="Today"
                amount={data?.revenue.today}
                currency={data?.revenue.currency ?? ""}
                loading={isLoading}
                icon={DollarSign}
              />
              <RevenueCard
                label="This Month"
                amount={data?.revenue.month}
                currency={data?.revenue.currency ?? ""}
                loading={isLoading}
                icon={CalendarDays}
              />
              <RevenueCard
                label="All Time"
                amount={data?.revenue.total}
                currency={data?.revenue.currency ?? ""}
                loading={isLoading}
                icon={Scissors}
              />
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                Appointment Overview
              </p>
              <h2 className="mt-2 font-display text-3xl">Booking Status</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {appointmentStatuses.map(({ label, count, icon: Icon, color }) => (
                <article
                  key={label}
                  className="flex items-center gap-3 border border-black/10 bg-white p-4"
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center ${color}`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl">
                      {isLoading ? "—" : count?.toLocaleString("en-US") ?? "0"}
                    </p>
                    <p className="truncate text-[10px] text-gray-500">{label}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section
            id="appointments"
            className="mt-8 border border-black/10 bg-white"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                  Latest Bookings
                </p>
                <h2 className="mt-2 font-display text-3xl">
                  Recent Appointments
                </h2>
              </div>
              <Link
                to="/admin/appointments"
                className="text-xs font-medium text-[#85672F] underline decoration-[#C6A15B]/50 underline-offset-4 transition hover:text-[#171717]"
              >
                View all appointments
              </Link>
            </div>
            <RecentAppointments
              data={data}
              isLoading={isLoading}
              isError={isError}
            />
          </section>

          <footer className="mt-8 border-t border-black/10 py-5 text-center text-[10px] tracking-wider text-gray-400">
            © {new Date().getFullYear()} Elegance Hair Studio
          </footer>
    </main>
  );
}

export default AdminDashboard;

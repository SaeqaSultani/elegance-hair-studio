
import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import StaffSidebar from "../../components/staff/StaffSidebar";

import {
  CalendarDays,
  Clock,
  Scissors,
  UserRound,
  LogOut,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useStaffAppointments } from "../../hooks/useStaffAppointments";
import { useUpdateStaffAppointmentStatus } from "../../hooks/useUpdateStaffAppointmentStatus";

import type {
  StaffAppointment,
  AppointmentStatus,
} from "../../types/appointment";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Kabul",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kabul",
});

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const styles: Record<AppointmentStatus, string> = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    COMPLETED: "bg-stone-100 text-stone-600 border-stone-200",
    CANCELLED: "bg-red-50 text-red-600 border-red-200",
    NO_SHOW: "bg-orange-50 text-orange-700 border-orange-200",
  };

  return (
    <span
      className={`inline-flex items-center border px-3 py-1 text-[10px] font-semibold tracking-wider ${styles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

function AppointmentCard({
  appointment,
  onUpdateStatus,
  isUpdating,
}: {
  appointment: StaffAppointment;
  onUpdateStatus: (
    appointmentId: string,
    status: "COMPLETED" | "NO_SHOW"
  ) => void;
  isUpdating: boolean;
}) {
  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);

  const canUpdate = appointment.status === "CONFIRMED";

  return (
    <article className="border border-black/10 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#927342]">
            Appointment
          </p>

          <h3 className="mt-2 font-display text-2xl text-dark">
            {appointment.service.name}
          </h3>
        </div>

        <StatusBadge status={appointment.status} />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Date
            </p>
            <p className="mt-1 text-sm text-dark">
              {dateFormatter.format(start)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Time
            </p>
            <p className="mt-1 text-sm text-dark">
              {timeFormatter.format(start)} – {timeFormatter.format(end)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <UserRound className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Customer
            </p>
            <p className="mt-1 text-sm text-dark">
              {appointment.customer.fullName}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Scissors className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Service Duration
            </p>
            <p className="mt-1 text-sm text-dark">
              {appointment.service.durationMinutes} minutes
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Mail className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Customer Email
            </p>
            <p className="mt-1 break-all text-sm text-dark">
              {appointment.customer.email}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone className="mt-1 text-[#C6A15B]" size={19} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Phone Number
            </p>
            <p className="mt-1 text-sm text-dark">
              {appointment.customer.phone || "Not provided"}
            </p>
          </div>
        </div>
      </div>

      {appointment.customerNotes && (
        <div className="mt-5 border-t border-black/10 pt-4">
          <p className="text-[10px] uppercase tracking-wider text-gray-400">
            Customer Notes
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {appointment.customerNotes}
          </p>
        </div>
      )}

      {canUpdate && (
        <div className="mt-6 flex flex-wrap gap-3 border-t border-black/10 pt-5">
          <button
            onClick={() => onUpdateStatus(appointment.id, "COMPLETED")}
            disabled={isUpdating}
            className="flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
            Mark as Completed
          </button>

          <button
            onClick={() => onUpdateStatus(appointment.id, "NO_SHOW")}
            disabled={isUpdating}
            className="flex items-center gap-2 border border-red-200 px-5 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle size={16} />
            Mark as No Show
          </button>
        </div>
      )}
    </article>
  );
}

function StaffDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const {
    data: appointments = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useStaffAppointments();

  const updateStatus = useUpdateStaffAppointmentStatus();

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kabul",
  });

  const todayAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          new Date(appointment.startTime).toLocaleDateString("en-CA", {
            timeZone: "Asia/Kabul",
          }) === today
      ),
    [appointments, today]
  );

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter(
          (appointment) =>
            new Date(appointment.startTime).getTime() > Date.now() &&
            ["PENDING", "CONFIRMED"].includes(appointment.status)
        )
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() -
            new Date(b.startTime).getTime()
        ),
    [appointments]
  );

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  ).length;

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  async function handleUpdateStatus(
    appointmentId: string,
    status: "COMPLETED" | "NO_SHOW"
  ) {
    const confirmed = window.confirm(
      status === "COMPLETED"
        ? "Are you sure you want to mark this appointment as completed?"
        : "Are you sure you want to mark this appointment as no show?"
    );

    if (!confirmed) return;

    try {
      await updateStatus.mutateAsync({ appointmentId, status });
    } catch (error) {
      console.error("Failed to update appointment status:", error);
      window.alert(
        "Unable to update appointment status. Please try again."
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#171717]">
      <header className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="font-display text-2xl tracking-wider">
            ELEGANCE<span className="text-[#C6A15B]">.</span>
            <span className="block text-[8px] tracking-[0.4em]">
              HAIR STUDIO
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-white/70 sm:block">
              {user?.fullName}
            </span>

            <button
              onClick={() => void handleLogout()}
              className="flex items-center gap-2 border border-white/20 px-4 py-2 text-xs transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

     <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[230px_1fr]">

  {/* Sidebar */}
  <StaffSidebar activeItem="overview" />

  {/* Main Content */}
  <main className="min-w-0">
          <section className="mb-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
              Staff Dashboard
            </p>

            <h1 className="mt-3 font-display text-4xl sm:text-5xl">
              Welcome back,
              <br />
              <span className="italic text-[#927342]">
                {user?.fullName}
              </span>
            </h1>

            <p className="mt-4 text-sm text-gray-500">
              Manage your schedule and take care of your clients.
            </p>
          </section>

          {/* Statistics */}
          <section className="mb-10 grid gap-4 sm:grid-cols-3">
            <div className="border border-black/10 bg-white p-5">
              <CalendarCheck className="text-[#C6A15B]" size={23} />
              <p className="mt-5 font-display text-3xl">
                {isLoading ? "—" : todayAppointments.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Today's Appointments
              </p>
            </div>

            <div className="border border-black/10 bg-white p-5">
              <Clock className="text-[#C6A15B]" size={23} />
              <p className="mt-5 font-display text-3xl">
                {isLoading ? "—" : upcomingAppointments.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Upcoming Appointments
              </p>
            </div>

            <div className="border border-black/10 bg-white p-5">
              <Scissors className="text-[#C6A15B]" size={23} />
              <p className="mt-5 font-display text-3xl">
                {isLoading ? "—" : completedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Completed Visits
              </p>
            </div>
          </section>

          {/* Appointments */}
          <section id="appointments">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                  Your Schedule
                </p>
                <h2 className="mt-2 font-display text-3xl">
                  My Appointments
                </h2>
              </div>

              <span className="text-xs text-gray-500">
                {appointments.length} appointment(s)
              </span>
            </div>

            {isLoading && (
              <div className="border border-black/10 bg-white p-12 text-center">
                <p className="text-sm text-gray-500">
                  Loading your appointments...
                </p>
              </div>
            )}

            {isError && (
              <div className="border border-red-200 bg-white p-8 text-center">
                <p className="text-sm text-red-600">
                  Unable to load your appointments.
                </p>

                <button
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-5 py-3 text-xs disabled:opacity-50"
                >
                  <RefreshCw size={14} />
                  {isFetching ? "Retrying..." : "Try Again"}
                </button>
              </div>
            )}

            {!isLoading && !isError && appointments.length === 0 && (
              <div className="border border-black/10 bg-white px-6 py-14 text-center">
                <CalendarDays
                  size={42}
                  className="mx-auto text-[#C6A15B]"
                />
                <h3 className="mt-5 font-display text-2xl">
                  Your Schedule is Clear
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                  You don't have any appointments assigned to you yet.
                  New bookings will appear here.
                </p>
              </div>
            )}

            {!isLoading && !isError && appointments.length > 0 && (
              <div className="flex flex-col gap-5">
                {[...appointments]
                  .sort(
                    (a, b) =>
                      new Date(a.startTime).getTime() -
                      new Date(b.startTime).getTime()
                  )
                  .map((appointment) => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      onUpdateStatus={handleUpdateStatus}
                      isUpdating={updateStatus.isPending}
                    />
                  ))}
              </div>
            )}
          </section>

          <footer className="mt-12 border-t border-black/10 py-6 text-center text-[10px] tracking-wider text-gray-400">
            © {new Date().getFullYear()} Elegance Hair Studio
          </footer>
        </main>
      </div>
    </div>
  );
}

export default StaffDashboard;

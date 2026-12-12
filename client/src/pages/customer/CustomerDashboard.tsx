
import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { AppointmentActions } from "../../components/customer/AppointmentActions";

import {
  CalendarDays,
  Clock,
  Scissors,
  UserRound,
  ArrowRight,
  Plus,
  LogOut,
  LayoutDashboard,
  CalendarCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useAppointments } from "../../hooks/useAppointments";
import { useSalonSettings } from "../../hooks/useSalonSettings";

import type { Appointment } from "../../types/appointment";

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

function formatPrice(price: string | number, currency: string) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return `${price} ${currency}`;
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function StatusBadge({ status }: { status: Appointment["status"] }) {
  const styles: Record<Appointment["status"], string> = {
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
  currency,
}: {
  appointment: Appointment;
  currency: string;
}) {
  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);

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
              Your Stylist
            </p>

            <p className="mt-1 text-sm text-dark">
              {appointment.staff.user.fullName}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Scissors className="mt-1 text-[#C6A15B]" size={19} />

          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-400">
              Duration & Price
            </p>

            <p className="mt-1 text-sm text-dark">
              {appointment.service.durationMinutes} minutes ·{" "}
              {formatPrice(appointment.priceAtBooking, currency)}
            </p>
          </div>
        </div>
      </div>

      {appointment.customerNotes && (
        <div className="mt-5 border-t border-black/10 pt-4">
          <p className="text-[10px] uppercase tracking-wider text-gray-400">
            Your Notes
          </p>

          <p className="mt-2 text-sm text-gray-600">
            {appointment.customerNotes}
          </p>
        </div>
      )}
      <AppointmentActions appointment={appointment} />
    </article>
  );
}

function CustomerDashboard() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const {
    data: appointments = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAppointments();

  const settingsQuery = useSalonSettings();
  const currency = settingsQuery.data?.currency || "USD";

  const now = Date.now();

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter(
          (appointment) =>
            new Date(appointment.startTime).getTime() > now &&
            ["PENDING", "CONFIRMED"].includes(appointment.status)
        )
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() -
            new Date(b.startTime).getTime()
        ),
    [appointments, now]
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

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#171717]">

      {/* Dashboard Header */}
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
              className="flex items-center gap-2 border border-white/20 px-4 py-2 text-xs hover:border-[#C6A15B] hover:text-[#C6A15B] transition"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[230px_1fr]">

        {/* Sidebar */}
        <aside className="h-fit border border-black/10 bg-white p-5">
          <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#927342]">
            Customer Menu
          </p>

          <nav className="flex flex-col gap-2">
            <a
              href="#overview"
              className="flex items-center gap-3 bg-[#171717] px-4 py-3 text-sm text-white"
            >
              <LayoutDashboard size={17} />
              Overview
            </a>

            <a
              href="#appointments"
              className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-[#F7F3ED]"
            >
              <CalendarDays size={17} />
              My Appointments
            </a>

            <Link
              to="/book-appointment"
              className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-[#F7F3ED]"
            >
              <Plus size={17} />
              Book Appointment
            </Link>
          </nav>

          <div className="mt-8 border-t border-black/10 pt-5">
            <p className="text-xs font-semibold">
              {user?.fullName}
            </p>

            <p className="mt-1 break-all text-[11px] text-gray-500">
              {user?.email}
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0" id="overview">

          <section className="mb-9 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
                Customer Dashboard
              </p>

              <h1 className="mt-3 font-display text-4xl sm:text-5xl">
                Welcome back,
                <br />
                <span className="italic text-[#927342]">
                  {user?.fullName}
                </span>
              </h1>

              <p className="mt-4 text-sm text-gray-500">
                Your personal beauty experience, all in one place.
              </p>
            </div>

            <Link
              to="/book-appointment"
              className="flex items-center gap-3 bg-[#C6A15B] px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#171717] hover:bg-[#171717] hover:text-white transition"
            >
              New Appointment <ArrowRight size={17} />
            </Link>
          </section>

          {/* Statistics */}
          <section className="mb-10 grid gap-4 sm:grid-cols-3">

            <div className="border border-black/10 bg-white p-5">
              <CalendarCheck className="text-[#C6A15B]" size={23} />

              <p className="mt-5 text-3xl font-display">
                {isLoading ? "—" : upcomingAppointments.length}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Upcoming Appointments
              </p>
            </div>

            <div className="border border-black/10 bg-white p-5">
              <Scissors className="text-[#C6A15B]" size={23} />

              <p className="mt-5 text-3xl font-display">
                {isLoading ? "—" : completedCount}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Completed Visits
              </p>
            </div>

            <div className="border border-black/10 bg-white p-5">
              <CalendarDays className="text-[#C6A15B]" size={23} />

              <p className="mt-5 text-3xl font-display">
                {isLoading ? "—" : appointments.length}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Total Appointments
              </p>
            </div>

          </section>

          {/* Appointments */}
          <section id="appointments">

            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                  Your Schedule
                </p>

                <h2 className="mt-2 font-display text-3xl">
                  My Appointments
                </h2>
              </div>

              {appointments.length > 0 && (
                <span className="text-xs text-gray-500">
                  {appointments.length} booking(s)
                </span>
              )}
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
                  className="mt-4 border border-[#C6A15B] px-5 py-3 text-xs disabled:opacity-50"
                >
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
                  Your Beauty Journey Starts Here
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                  You don't have any appointments yet.
                  Book your first visit and enjoy the Elegance experience.
                </p>

                <Link
                  to="/book-appointment"
                  className="mt-7 inline-flex items-center gap-3 bg-[#C6A15B] px-7 py-4 text-xs font-semibold uppercase tracking-wider"
                >
                  Book Your First Visit <ArrowRight size={16} />
                </Link>
              </div>
            )}

            {!isLoading && !isError && appointments.length > 0 && (
              <>
                {upcomingAppointments.length === 0 && (
                  <p className="mb-5 border border-black/10 bg-white p-5 text-sm text-gray-500">
                    You have no upcoming appointments.
                  </p>
                )}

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
                        currency={currency}
                      />
                    ))}
                </div>
              </>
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

export default CustomerDashboard;

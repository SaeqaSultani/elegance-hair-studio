import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { isAxiosError } from "axios";
import {
  CalendarDays,
  Check,
  Clock3,
  Search,
  UserRoundX,
  X,
  RefreshCw,
} from "lucide-react";
import type {
  AdminAppointment,
  AdminAppointmentStatus,
  AppointmentStatus,
} from "../../types/appointment";
import { useAdminAppointments } from "../../hooks/useAdminAppointments";
import { useUpdateAdminAppointmentStatus } from "../../hooks/useUpdateAdminAppointmentStatus";
import { useSalonSettings } from "../../hooks/useSalonSettings";

type StatusFilter = "ALL" | AppointmentStatus;

const statusLabels: Record<AppointmentStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

const statusClasses: Record<AppointmentStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-stone-200 bg-stone-100 text-stone-600",
  CANCELLED: "border-red-200 bg-red-50 text-red-600",
  NO_SHOW: "border-orange-200 bg-orange-50 text-orange-700",
};

function formatCurrency(
  price: string | number,
  currency: string | undefined
) {
  if (!currency) {
    return "—";
  }

  const amount = Number(price);
  if (!Number.isFinite(amount)) {
    return `${price} ${currency}`;
  }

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

function AppointmentDateTime({
  appointment,
  timeZone,
}: {
  appointment: AdminAppointment;
  timeZone: string;
}) {
  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);
  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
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
      <p className="font-medium text-[#171717]">{date}</p>
      <p className="mt-1 text-[11px] text-gray-500">
        {timeFormatter.format(start)} – {timeFormatter.format(end)}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap border px-2.5 py-1 text-[10px] font-semibold ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  variant,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  variant: "gold" | "neutral" | "danger";
  children: ReactNode;
}) {
  const variants = {
    gold:
      "border-[#C6A15B] bg-[#C6A15B] text-[#171717] hover:bg-[#D5B875]",
    neutral:
      "border-black/15 bg-white text-[#4B4B4B] hover:bg-[#F7F3ED]",
    danger: "border-red-200 bg-white text-red-600 hover:bg-red-50",
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 border px-2.5 py-2 text-[10px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]}`}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

function AppointmentActions({
  appointment,
  disabled,
  onChangeStatus,
}: {
  appointment: AdminAppointment;
  disabled: boolean;
  onChangeStatus: (
    appointment: AdminAppointment,
    status: AdminAppointmentStatus
  ) => void;
}) {
  if (appointment.status === "PENDING") {
    return (
      <div className="flex flex-wrap gap-2">
        <ActionButton
          label="Confirm"
          onClick={() => onChangeStatus(appointment, "CONFIRMED")}
          disabled={disabled}
          variant="gold"
        >
          <Check size={13} aria-hidden="true" />
        </ActionButton>
        <ActionButton
          label="Cancel"
          onClick={() => onChangeStatus(appointment, "CANCELLED")}
          disabled={disabled}
          variant="danger"
        >
          <X size={13} aria-hidden="true" />
        </ActionButton>
      </div>
    );
  }

  if (appointment.status === "CONFIRMED") {
    return (
      <div className="flex flex-wrap gap-2">
        <ActionButton
          label="Complete"
          onClick={() => onChangeStatus(appointment, "COMPLETED")}
          disabled={disabled}
          variant="gold"
        >
          <Check size={13} aria-hidden="true" />
        </ActionButton>
        <ActionButton
          label="No show"
          onClick={() => onChangeStatus(appointment, "NO_SHOW")}
          disabled={disabled}
          variant="neutral"
        >
          <UserRoundX size={13} aria-hidden="true" />
        </ActionButton>
        <ActionButton
          label="Cancel"
          onClick={() => onChangeStatus(appointment, "CANCELLED")}
          disabled={disabled}
          variant="danger"
        >
          <X size={13} aria-hidden="true" />
        </ActionButton>
      </div>
    );
  }

  return <span className="text-[11px] text-gray-400">No actions</span>;
}

function getUpdateErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      "The appointment could not be updated. Please try again."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "The appointment could not be updated. Please try again.";
}

function AdminAppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const {
    data: appointments = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAdminAppointments();
  const settingsQuery = useSalonSettings();
  const updateStatus = useUpdateAdminAppointmentStatus();
  const currency = settingsQuery.data?.currency;
  const timeZone = settingsQuery.data?.timezone || "Asia/Kabul";

  const filteredAppointments = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return appointments.filter((appointment) => {
      const matchesStatus =
        statusFilter === "ALL" || appointment.status === statusFilter;
      const matchesSearch =
        !term ||
        [
          appointment.customer.fullName,
          appointment.customer.email,
          appointment.service.name,
          appointment.staff.user.fullName,
          appointment.staff.user.email,
        ].some((value) => value.toLocaleLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    });
  }, [appointments, search, statusFilter]);

  function handleStatusChange(
    appointment: AdminAppointment,
    status: AdminAppointmentStatus
  ) {
    const confirmed = window.confirm(
      `Change ${appointment.customer.fullName}'s appointment to ${statusLabels[status]}?`
    );

    if (!confirmed) return;

    updateStatus.mutate({ appointmentId: appointment.id, status });
  }

  return (
    <main className="min-w-0">
      <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            Salon Schedule
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">
            Appointments
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Review bookings and update their status.
          </p>
        </div>
        <p className="text-[10px] text-gray-500">
          Times shown in {timeZone}
        </p>
      </section>

      <section
        aria-label="Appointment status totals"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
      >
        {(
          [
            "PENDING",
            "CONFIRMED",
            "COMPLETED",
            "CANCELLED",
            "NO_SHOW",
          ] as const
        ).map((status) => {
          const count = appointments.filter(
            (appointment) => appointment.status === status
          ).length;

          return (
            <button
              key={status}
              type="button"
              onClick={() =>
                setStatusFilter((current) =>
                  current === status ? "ALL" : status
                )
              }
              aria-pressed={statusFilter === status}
              className={`border p-4 text-left transition ${
                statusFilter === status
                  ? "border-[#C6A15B] bg-[#F3E8D2]"
                  : "border-black/10 bg-white hover:border-[#C6A15B]/60"
              }`}
            >
              <p className="font-display text-2xl">
                {isLoading ? "—" : count.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                {statusLabels[status]}
              </p>
            </button>
          );
        })}
      </section>

      {settingsQuery.isError && (
        <p
          role="alert"
          className="mb-4 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          Salon settings could not be loaded. Prices are hidden until the
          configured currency is available.
        </p>
      )}

      <section className="border border-black/10 bg-white">
        <div className="flex flex-col gap-4 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-display text-2xl">All Bookings</h2>
            <p className="mt-1 text-[11px] text-gray-500">
              {isLoading
                ? "Loading appointments..."
                : `${filteredAppointments.length.toLocaleString("en-US")} shown · ${appointments.length.toLocaleString("en-US")} total`}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search appointments</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer, service or staff"
              className="w-full border border-black/15 bg-white py-3 pl-9 pr-3 text-xs outline-none transition placeholder:text-gray-400 focus:border-[#C6A15B]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-black/10 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            aria-pressed={statusFilter === "ALL"}
            className={`border px-3 py-2 text-[10px] transition ${
              statusFilter === "ALL"
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-black/10 text-gray-600 hover:bg-[#F7F3ED]"
            }`}
          >
            All statuses
          </button>
          {(
            [
              "PENDING",
              "CONFIRMED",
              "COMPLETED",
              "CANCELLED",
              "NO_SHOW",
            ] as const
          ).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={`border px-3 py-2 text-[10px] transition ${
                statusFilter === status
                  ? "border-[#C6A15B] bg-[#F3E8D2] text-[#171717]"
                  : "border-black/10 text-gray-600 hover:bg-[#F7F3ED]"
              }`}
            >
              {statusLabels[status]}
            </button>
          ))}
        </div>

        {updateStatus.isError && (
          <div
            role="alert"
            className="border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-700"
          >
            {getUpdateErrorMessage(updateStatus.error)}
          </div>
        )}

        {isError ? (
          <div className="px-6 py-12 text-center">
            <p role="alert" className="text-sm text-red-700">
              Unable to load appointments.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs transition hover:bg-[#F7F3ED] disabled:opacity-50"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        ) : isLoading ? (
          <div className="space-y-3 p-5" aria-label="Loading appointments">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse bg-[#F1EEE8]"
              />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <CalendarDays
              size={38}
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
        ) : filteredAppointments.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search
              size={32}
              className="mx-auto text-gray-400"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-xl">
              No matching appointments
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try a different search term or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-xs">
              <thead className="border-b border-black/10 bg-[#FAF8F4] text-[10px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Service</th>
                  <th scope="col" className="px-4 py-3 font-medium">Staff</th>
                  <th scope="col" className="px-4 py-3 font-medium">Date &amp; time</th>
                  <th scope="col" className="px-4 py-3 font-medium">Price</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filteredAppointments.map((appointment) => (
                  <tr
                    key={appointment.id}
                    className="align-top transition hover:bg-[#FAF8F4]"
                  >
                    <td className="px-4 py-4">
                      <p className="font-medium text-[#171717]">
                        {appointment.customer.fullName}
                      </p>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {appointment.customer.email}
                      </p>
                      {appointment.customer.phone && (
                        <p className="mt-1 text-[11px] text-gray-500">
                          {appointment.customer.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium">{appointment.service.name}</p>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {appointment.service.durationMinutes} min
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p>{appointment.staff.user.fullName}</p>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {appointment.staff.user.email}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <AppointmentDateTime
                        appointment={appointment}
                        timeZone={timeZone}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-medium">
                      {formatCurrency(appointment.priceAtBooking, currency)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={appointment.status} />
                    </td>
                    <td className="px-4 py-4">
                      <AppointmentActions
                        appointment={appointment}
                        disabled={updateStatus.isPending}
                        onChangeStatus={handleStatusChange}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-4 flex items-center gap-2 text-[10px] text-gray-500">
        <Clock3 size={13} aria-hidden="true" />
        Status changes follow the salon's appointment workflow.
      </p>
      {updateStatus.isPending && (
        <p className="sr-only" role="status">
          Updating appointment status
        </p>
      )}
      {updateStatus.isSuccess && (
        <p className="sr-only" role="status">
          Appointment status updated
        </p>
      )}
    </main>
  );
}

export default AdminAppointmentsPage;

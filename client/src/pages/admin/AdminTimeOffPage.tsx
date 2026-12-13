import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  CalendarDays,
  Clock3,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useAdminStaff } from "../../hooks/useAdminStaff";
import {
  useCreateStaffTimeOff,
  useDeleteStaffTimeOff,
  useStaffTimeOffs,
} from "../../hooks/useStaffTimeOffs";
import type { TimeOffRecord } from "../../types/staff-schedule";

type ApiErrorResponse = {
  message?: string;
  errors?: {
    formErrors?: string[];
    fieldErrors?: Record<string, string[]>;
  };
};

function getErrorMessage(error: unknown) {
  if (isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response?.data;
    const validationMessage = response?.errors?.fieldErrors
      ? Object.values(response.errors.fieldErrors).flat().find(Boolean)
      : response?.errors?.formErrors?.find(Boolean);

    return (
      validationMessage ||
      response?.message ||
      "The time off record could not be updated. Please try again."
    );
  }

  if (error instanceof Error) return error.message;
  return "The time off record could not be updated. Please try again.";
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kabul",
  }).format(new Date(value));
}

function TimeOffCard({
  timeOff,
  onDelete,
  isDeleting,
}: {
  timeOff: TimeOffRecord;
  onDelete: (timeOff: TimeOffRecord) => void;
  isDeleting: boolean;
}) {
  return (
    <article className="flex flex-col justify-between gap-5 border border-black/10 bg-white p-5 sm:flex-row sm:items-start sm:p-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[#927342]">
          <CalendarDays size={16} aria-hidden="true" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
            Time off period
          </p>
        </div>
        <p className="mt-3 text-sm font-medium text-[#171717]">
          {formatDateTime(timeOff.startDateTime)}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          through {formatDateTime(timeOff.endDateTime)}
        </p>
        {timeOff.reason && (
          <p className="mt-4 border-l-2 border-[#C6A15B] pl-3 text-sm leading-6 text-gray-600">
            {timeOff.reason}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDelete(timeOff)}
        disabled={isDeleting}
        className="inline-flex shrink-0 items-center justify-center gap-2 border border-red-200 px-4 py-2.5 text-xs text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 size={14} aria-hidden="true" />
        Cancel record
      </button>
    </article>
  );
}

function AdminTimeOffPage() {
  const staffQuery = useAdminStaff();
  const activeStaff = useMemo(
    () =>
      (staffQuery.data ?? []).filter(
        (staffMember) => staffMember.isActive && staffMember.user.isActive
      ),
    [staffQuery.data]
  );
  const [requestedStaffId, setRequestedStaffId] = useState("");
  const selectedStaffId = activeStaff.some(
    (staffMember) => staffMember.id === requestedStaffId
  )
    ? requestedStaffId
    : activeStaff[0]?.id ?? "";
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [actionMessage, setActionMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const timeOffQuery = useStaffTimeOffs(selectedStaffId || undefined);
  const createTimeOff = useCreateStaffTimeOff();
  const deleteTimeOff = useDeleteStaffTimeOff();

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionMessage(null);

    const start = new Date(`${startDate}T00:00:00+04:30`);
    const end = new Date(`${endDate}T23:59:59.999+04:30`);

    if (
      !startDate ||
      !endDate ||
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      end <= start
    ) {
      setActionMessage({
        kind: "error",
        text: "The end date and time must be after the start date and time.",
      });
      return;
    }

    try {
      await createTimeOff.mutateAsync({
        staffId: selectedStaffId,
        payload: {
          startDateTime: start.toISOString(),
          endDateTime: end.toISOString(),
          ...(reason.trim() ? { reason: reason.trim() } : {}),
        },
      });
      setStartDate("");
      setEndDate("");
      setReason("");
      setActionMessage({
        kind: "success",
        text: "Time off period added successfully.",
      });
    } catch (error) {
      setActionMessage({ kind: "error", text: getErrorMessage(error) });
    }
  }

  async function handleDelete(timeOff: TimeOffRecord) {
    if (
      !window.confirm(
        "Cancel this time off record? This action cannot be undone."
      )
    ) {
      return;
    }

    setActionMessage(null);
    try {
      await deleteTimeOff.mutateAsync({
        id: timeOff.id,
        staffId: selectedStaffId,
      });
      setActionMessage({
        kind: "success",
        text: "Time off record cancelled successfully.",
      });
    } catch (error) {
      setActionMessage({ kind: "error", text: getErrorMessage(error) });
    }
  }

  return (
    <main className="min-w-0">
      <section className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
          Team Availability
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">Time Off</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
          Review and manage planned time away for each team member.
        </p>
      </section>

      <section className="mb-5 border border-black/10 bg-white p-5 sm:p-6">
        <label
          htmlFor="time-off-staff"
          className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#927342]"
        >
          Select staff member
        </label>
        {staffQuery.isLoading ? (
          <div className="h-11 animate-pulse bg-[#F1EEE8]" />
        ) : staffQuery.isError ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="alert" className="text-sm text-red-700">
              Unable to load staff members.
            </p>
            <button
              type="button"
              onClick={() => void staffQuery.refetch()}
              disabled={staffQuery.isFetching}
              className="inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs disabled:opacity-50"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {staffQuery.isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        ) : activeStaff.length === 0 ? (
          <p className="border border-dashed border-black/15 bg-[#FAF8F4] px-4 py-5 text-sm text-gray-500">
            No active staff members are available.
          </p>
        ) : (
          <select
            id="time-off-staff"
            value={selectedStaffId}
            onChange={(event) => {
              setRequestedStaffId(event.target.value);
              setActionMessage(null);
            }}
            className="w-full border border-black/15 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#C6A15B] sm:max-w-md"
          >
            {activeStaff.map((staffMember) => (
              <option key={staffMember.id} value={staffMember.id}>
                {staffMember.user.fullName}
              </option>
            ))}
          </select>
        )}
      </section>

      {actionMessage && (
        <p
          role={actionMessage.kind === "error" ? "alert" : "status"}
          className={`mb-5 border px-4 py-3 text-sm ${
            actionMessage.kind === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {actionMessage.text}
        </p>
      )}

      {selectedStaffId && (
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                Records
              </p>
              <h2 className="mt-2 font-display text-3xl">Existing Time Off</h2>
            </div>
            {timeOffQuery.data && (
              <span className="text-xs text-gray-500">
                {timeOffQuery.data.length} record(s)
              </span>
            )}
          </div>

          {timeOffQuery.isLoading && !timeOffQuery.data && (
            <div className="space-y-3">
              {Array.from({ length: 2 }, (_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse border border-black/10 bg-white"
                />
              ))}
            </div>
          )}

          {timeOffQuery.isError && !timeOffQuery.data && (
            <div className="border border-red-200 bg-white px-6 py-10 text-center">
              <p role="alert" className="text-sm text-red-700">
                Unable to load time off records.
              </p>
              <button
                type="button"
                onClick={() => void timeOffQuery.refetch()}
                disabled={timeOffQuery.isFetching}
                className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs disabled:opacity-50"
              >
                <RefreshCw size={14} aria-hidden="true" />
                {timeOffQuery.isFetching ? "Retrying..." : "Try again"}
              </button>
            </div>
          )}

          {timeOffQuery.data && timeOffQuery.data.length === 0 && (
            <div className="border border-black/10 bg-white px-6 py-12 text-center">
              <Clock3
                size={36}
                className="mx-auto text-[#C6A15B]"
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-2xl">
                No time off scheduled
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Add a time-off period below when needed.
              </p>
            </div>
          )}

          {timeOffQuery.data && timeOffQuery.data.length > 0 && (
            <div className="space-y-3">
              {timeOffQuery.data.map((timeOff) => (
                <TimeOffCard
                  key={timeOff.id}
                  timeOff={timeOff}
                  onDelete={(record) => void handleDelete(record)}
                  isDeleting={deleteTimeOff.isPending}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {selectedStaffId && (
        <section className="mt-8 border border-black/10 bg-white p-5 sm:p-7">
          <div className="mb-5">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
              New record
            </p>
            <h2 className="mt-2 font-display text-3xl">
              Add Time Off Period
            </h2>
          </div>
          <form onSubmit={(event) => void handleCreate(event)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-gray-600">
                <span className="mb-2 block">Start date</span>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full border border-black/15 bg-white px-3 py-3 text-sm text-[#171717] outline-none focus:border-[#C6A15B]"
                />
              </label>
              <label className="text-xs text-gray-600">
                <span className="mb-2 block">End date</span>
                <input
                  type="date"
                  required
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full border border-black/15 bg-white px-3 py-3 text-sm text-[#171717] outline-none focus:border-[#C6A15B]"
                />
              </label>
            </div>
            <label className="mt-4 block text-xs text-gray-600">
              <span className="mb-2 block">Reason or note (optional)</span>
              <textarea
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="w-full resize-y border border-black/15 bg-white px-3 py-3 text-sm text-[#171717] outline-none focus:border-[#C6A15B]"
              />
            </label>
            <button
              type="submit"
              disabled={createTimeOff.isPending || timeOffQuery.isLoading}
              className="mt-5 inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={15} aria-hidden="true" />
              {createTimeOff.isPending ? "Adding..." : "Add time off"}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

export default AdminTimeOffPage;

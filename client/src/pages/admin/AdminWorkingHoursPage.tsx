import { useMemo, useState } from "react";
import { isAxiosError } from "axios";
import {
  CalendarDays,
  Clock3,
  Coffee,
  RefreshCw,
  Save,
} from "lucide-react";
import { useAdminStaff } from "../../hooks/useAdminStaff";
import {
  useSaveStaffWorkingHour,
  useStaffWorkingHours,
} from "../../hooks/useStaffWorkingHours";
import type {
  SaveWorkingHourPayload,
  WorkingHour,
} from "../../types/staff-schedule";

const weekDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type DayDraft = {
  dayOfWeek: number;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
  hasBreak: boolean;
  breakStartTime: string;
  breakEndTime: string;
};

type ApiErrorResponse = {
  message?: string;
  errors?: {
    formErrors?: string[];
    fieldErrors?: Record<string, string[]>;
  };
};

function minuteToTime(minute: number) {
  if (minute === 1440) return "24:00";
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function timeToMinute(time: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return -1;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 24 || minutes > 59 || (hours === 24 && minutes !== 0)) {
    return -1;
  }
  return hours * 60 + minutes;
}

function createDayDrafts(workingHours: WorkingHour[]): DayDraft[] {
  const byDay = new Map(
    workingHours.map((workingHour) => [workingHour.dayOfWeek, workingHour])
  );

  return weekDays.map((_, dayOfWeek) => {
    const workingHour = byDay.get(dayOfWeek);

    return {
      dayOfWeek,
      isAvailable: workingHour?.isAvailable ?? false,
      startTime: minuteToTime(workingHour?.startMinute ?? 540),
      endTime: minuteToTime(workingHour?.endMinute ?? 1020),
      hasBreak:
        workingHour?.breakStartMinute != null &&
        workingHour.breakEndMinute != null,
      breakStartTime:
        workingHour?.breakStartMinute == null
          ? ""
          : minuteToTime(workingHour.breakStartMinute),
      breakEndTime:
        workingHour?.breakEndMinute == null
          ? ""
          : minuteToTime(workingHour.breakEndMinute),
    };
  });
}

function getErrorMessage(error: unknown) {
  if (isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response?.data;
    const validationMessage = response?.errors?.fieldErrors
      ? Object.values(response.errors.fieldErrors).flat().find(Boolean)
      : response?.errors?.formErrors?.find(Boolean);

    return (
      validationMessage ||
      response?.message ||
      "Working hours could not be saved. Please try again."
    );
  }

  if (error instanceof Error) return error.message;
  return "Working hours could not be saved. Please try again.";
}

function AdminWorkingHoursPage() {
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
  const [dayDraftsByStaff, setDayDraftsByStaff] = useState<
    Record<string, DayDraft[]>
  >({});
  const [actionMessage, setActionMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const workingHoursQuery = useStaffWorkingHours(selectedStaffId || undefined);
  const saveWorkingHour = useSaveStaffWorkingHour();
  const dayDrafts =
    dayDraftsByStaff[selectedStaffId] ??
    (workingHoursQuery.data ? createDayDrafts(workingHoursQuery.data) : []);

  function updateDay(dayOfWeek: number, patch: Partial<DayDraft>) {
    const currentDrafts =
      dayDraftsByStaff[selectedStaffId] ??
      (workingHoursQuery.data ? createDayDrafts(workingHoursQuery.data) : []);
    setDayDraftsByStaff((current) => ({
      ...current,
      [selectedStaffId]: currentDrafts.map((day) =>
        day.dayOfWeek === dayOfWeek ? { ...day, ...patch } : day
      ),
    }));
    setActionMessage(null);
  }

  async function handleSave(day: DayDraft) {
    setActionMessage(null);

    const startMinute = timeToMinute(day.startTime);
    const endMinute = timeToMinute(day.endTime);
    const breakStartMinute = day.hasBreak
      ? timeToMinute(day.breakStartTime)
      : null;
    const breakEndMinute = day.hasBreak
      ? timeToMinute(day.breakEndTime)
      : null;

    if (
      !day.startTime ||
      !day.endTime ||
      startMinute < 0 ||
      endMinute < 0 ||
      startMinute >= endMinute
    ) {
      setActionMessage({
        kind: "error",
        text: `${weekDays[day.dayOfWeek]}: end time must be after start time.`,
      });
      return;
    }

    if (
      day.hasBreak &&
      (!day.breakStartTime ||
        !day.breakEndTime ||
        breakStartMinute === null ||
        breakEndMinute === null ||
        breakStartMinute >= breakEndMinute ||
        breakStartMinute < startMinute ||
        breakEndMinute > endMinute)
    ) {
      setActionMessage({
        kind: "error",
        text: `${weekDays[day.dayOfWeek]}: break must be within working hours.`,
      });
      return;
    }

    const payload: SaveWorkingHourPayload = {
      dayOfWeek: day.dayOfWeek,
      startMinute,
      endMinute,
      breakStartMinute,
      breakEndMinute,
      isAvailable: day.isAvailable,
    };

    try {
      const savedWorkingHour = await saveWorkingHour.mutateAsync({
        staffId: selectedStaffId,
        payload,
      });
      setDayDraftsByStaff((current) => {
        const staffDrafts = current[selectedStaffId];
        if (!staffDrafts) return current;

        const savedDraft = createDayDrafts([savedWorkingHour])[
          savedWorkingHour.dayOfWeek
        ];
        return {
          ...current,
          [selectedStaffId]: staffDrafts.map((draft) =>
            draft.dayOfWeek === savedWorkingHour.dayOfWeek
              ? savedDraft
              : draft
          ),
        };
      });
      setActionMessage({
        kind: "success",
        text: `${weekDays[day.dayOfWeek]} working hours saved successfully.`,
      });
    } catch (error) {
      setActionMessage({ kind: "error", text: getErrorMessage(error) });
    }
  }

  return (
    <main className="min-w-0">
      <section className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
          Team Schedule
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">
          Working Hours
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
          Set each team member&apos;s weekly availability and break times.
        </p>
      </section>

      <section className="mb-5 border border-black/10 bg-white p-5 sm:p-6">
        <label
          htmlFor="working-hours-staff"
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
            id="working-hours-staff"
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

      {selectedStaffId &&
        workingHoursQuery.isLoading &&
        !workingHoursQuery.data && (
          <div className="space-y-3">
            {weekDays.map((day) => (
              <div
                key={day}
                className="h-28 animate-pulse border border-black/10 bg-white"
              />
            ))}
          </div>
        )}

      {selectedStaffId &&
        workingHoursQuery.isError &&
        !workingHoursQuery.data && (
          <div className="border border-red-200 bg-white px-6 py-10 text-center">
            <p role="alert" className="text-sm text-red-700">
              Unable to load this staff member&apos;s working hours.
            </p>
            <button
              type="button"
              onClick={() => void workingHoursQuery.refetch()}
              disabled={workingHoursQuery.isFetching}
              className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs disabled:opacity-50"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {workingHoursQuery.isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        )}

      {selectedStaffId && workingHoursQuery.data && (
        <>
          {workingHoursQuery.data.length === 0 && (
            <p className="mb-4 border border-[#E6D8BC] bg-[#FBF7EF] px-4 py-3 text-sm text-[#725A32]">
              No schedule has been saved yet. Days start as unavailable; enable
              each working day and save it individually.
            </p>
          )}

          <section aria-label="Weekly schedule" className="space-y-3">
            {dayDrafts.map((day) => (
              <article
                key={day.dayOfWeek}
                className="border border-black/10 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={18}
                      className="text-[#C6A15B]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-xl">
                      {weekDays[day.dayOfWeek]}
                    </h2>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={day.isAvailable}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          isAvailable: event.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#C6A15B]"
                    />
                    {day.isAvailable ? "Working day" : "Day off"}
                  </label>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <label className="text-xs text-gray-500">
                    <span className="mb-2 flex items-center gap-2">
                      <Clock3 size={14} className="text-[#927342]" />
                      Start time
                    </span>
                    <input
                      type="time"
                      value={day.startTime}
                      disabled={!day.isAvailable}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          startTime: event.target.value,
                        })
                      }
                      className="w-full border border-black/15 bg-white px-3 py-2.5 text-sm text-[#171717] disabled:bg-stone-100 disabled:text-gray-400"
                    />
                  </label>
                  <label className="text-xs text-gray-500">
                    <span className="mb-2 flex items-center gap-2">
                      <Clock3 size={14} className="text-[#927342]" />
                      End time
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]|24:00"
                      value={day.endTime}
                      disabled={!day.isAvailable}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          endTime: event.target.value,
                        })
                      }
                      placeholder="HH:MM"
                      className="w-full border border-black/15 bg-white px-3 py-2.5 text-sm text-[#171717] disabled:bg-stone-100 disabled:text-gray-400"
                    />
                  </label>
                  <label className="text-xs text-gray-500">
                    <span className="mb-2 flex items-center gap-2">
                      <Coffee size={14} className="text-[#927342]" />
                      Break starts
                    </span>
                    <input
                      type="time"
                      value={day.breakStartTime}
                      disabled={!day.isAvailable || !day.hasBreak}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          breakStartTime: event.target.value,
                        })
                      }
                      className="w-full border border-black/15 bg-white px-3 py-2.5 text-sm text-[#171717] disabled:bg-stone-100 disabled:text-gray-400"
                    />
                  </label>
                  <label className="text-xs text-gray-500">
                    <span className="mb-2 flex items-center gap-2">
                      <Coffee size={14} className="text-[#927342]" />
                      Break ends
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]|24:00"
                      value={day.breakEndTime}
                      disabled={!day.isAvailable || !day.hasBreak}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          breakEndTime: event.target.value,
                        })
                      }
                      placeholder="HH:MM"
                      className="w-full border border-black/15 bg-white px-3 py-2.5 text-sm text-[#171717] disabled:bg-stone-100 disabled:text-gray-400"
                    />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-600">
                    <input
                      type="checkbox"
                      checked={day.hasBreak}
                      disabled={!day.isAvailable}
                      onChange={(event) =>
                        updateDay(day.dayOfWeek, {
                          hasBreak: event.target.checked,
                          ...(event.target.checked
                            ? {}
                            : { breakStartTime: "", breakEndTime: "" }),
                        })
                      }
                      className="h-4 w-4 accent-[#C6A15B]"
                    />
                    Configure a break
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleSave(day)}
                    disabled={saveWorkingHour.isPending}
                    className="inline-flex items-center gap-2 bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save size={14} aria-hidden="true" />
                    {saveWorkingHour.isPending ? "Saving..." : "Save day"}
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}

export default AdminWorkingHoursPage;

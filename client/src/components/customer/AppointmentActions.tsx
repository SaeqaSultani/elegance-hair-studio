
import { useState } from "react";
import axios from "axios";

import {
  CalendarClock,
  CalendarX,
  Check,
  X,
  Clock,
} from "lucide-react";

import type { Appointment } from "../../types/appointment";

import { useAvailableSlots } from "../../hooks/useAvailableSlots";

import {
  useCancelAppointment,
  useRescheduleAppointment,
} from "../../hooks/useAppointmentActions";

function getKabulDate(date: string | Date): string {
  const value = date instanceof Date ? date : new Date(date);

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function formatKabulTime(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

function getFriendlyError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    if (error.response.status === 401) {
      return "Your session may have expired. Please sign in again.";
    }

    if (error.response.status === 404) {
      return "This appointment is no longer available for this action.";
    }

    if (error.response.status === 409) {
      return "This time slot is no longer available. Please choose another time.";
    }
  }

  return "Something went wrong. Please try again.";
}

// Reschedule Dialog
function RescheduleDialog({
  appointment,
  onClose,
}: {
  appointment: Appointment;
  onClose: () => void;
}) {
  const [date, setDate] = useState(
    getKabulDate(appointment.startTime)
  );

  const [selectedSlot, setSelectedSlot] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    data: slots = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAvailableSlots(
    appointment.serviceId,
    date,
    appointment.staffId
  );

  const rescheduleMutation = useRescheduleAppointment();

  const today = getKabulDate(new Date());

  async function handleReschedule() {
    if (!selectedSlot) return;

    setErrorMessage("");

    try {
      await rescheduleMutation.mutateAsync({
        appointmentId: appointment.id,
        startTime: selectedSlot,
      });

      setSuccess(true);
    } catch (error) {
      setErrorMessage(getFriendlyError(error));
    }
  }

  

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reschedule-title"
        className="my-auto w-full max-w-lg bg-[#F7F3ED] p-6 shadow-2xl sm:p-8"
      >

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
              Your Appointment
            </p>

            <h2
              id="reschedule-title"
              className="mt-2 font-display text-3xl"
            >
              {success ? "Appointment Updated" : "Reschedule Visit"}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {appointment.service.name} · {appointment.staff.user.fullName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-gray-500 transition hover:text-black"
          >
            <X size={21} />
          </button>
        </div>

        {success ? (
          <div className="mt-8 border border-emerald-200 bg-white p-7 text-center">
            <Check
              size={36}
              className="mx-auto text-emerald-600"
            />

            <h3 className="mt-4 font-display text-2xl">
              Your new time is confirmed
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Your appointment details have been updated successfully.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 bg-[#171717] px-8 py-3 text-xs font-semibold tracking-wider text-white hover:bg-[#C6A15B] hover:text-[#171717]"
            >
              DONE
            </button>
          </div>
        ) : (
          <>
            <div className="mt-7">
              <label
                htmlFor="reschedule-date"
                className="mb-3 block text-[10px] font-semibold uppercase tracking-wider"
              >
                Select New Date
              </label>

              <input
                id="reschedule-date"
                type="date"
                min={today}
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setSelectedSlot("");
                  setErrorMessage("");
                }}
                className="h-12 w-full border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#C6A15B]"
              />
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <label className="text-[10px] font-semibold uppercase tracking-wider">
                  Available Time Slots
                </label>

                {slots.length > 0 && (
                  <span className="text-[10px] text-gray-500">
                    {slots.length} available
                  </span>
                )}
              </div>

              {isLoading ? (
                <p className="mt-5 bg-white p-6 text-center text-sm text-gray-500">
                  Finding available times...
                </p>
              ) : isError ? (
                <div className="mt-4 bg-white p-6 text-center">
                  <p className="text-sm text-red-600">
                    Unable to load available times.
                  </p>

                  <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    className="mt-3 text-xs font-semibold text-[#927342]"
                  >
                    {isFetching ? "Loading..." : "Try Again"}
                  </button>
                </div>
              ) : slots.length === 0 ? (
                <p className="mt-4 bg-white p-6 text-center text-sm text-gray-500">
                  No available appointments on this date.
                  Please select another date.
                </p>
              ) : (
                <div className="mt-4 grid max-h-52 grid-cols-3 gap-2 overflow-y-auto">
                  {slots.map((slot) => {
                    const selected = selectedSlot === slot.startTime;

                    return (
                      <button
                        key={`${slot.staffId}-${slot.startTime}`}
                        type="button"
                        onClick={() => {
                          setSelectedSlot(slot.startTime);
                          setErrorMessage("");
                        }}
                        className={`flex min-h-12 items-center justify-center gap-1 border px-2 text-xs transition ${
                          selected
                            ? "border-[#C6A15B] bg-[#171717] text-white"
                            : "border-black/10 bg-white text-gray-700 hover:border-[#C6A15B]"
                        }`}
                      >
                        {selected && <Check size={13} />}
                        {formatKabulTime(slot.startTime)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {selectedSlot && (
              <div className="mt-5 flex items-center gap-3 border border-[#C6A15B]/40 bg-white p-4">
                <Clock size={19} className="text-[#927342]" />

                <div>
                  <p className="text-[9px] uppercase tracking-wider text-gray-400">
                    Selected New Time
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {formatKabulTime(selectedSlot)}
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="mt-4 border-l-2 border-red-500 bg-red-50 p-3 text-xs text-red-700"
              >
                {errorMessage}
              </p>
            )}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-black/20 py-3 text-xs font-semibold tracking-wider hover:bg-white"
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={() => void handleReschedule()}
                disabled={
                  !selectedSlot ||
                  rescheduleMutation.isPending
                }
                className="flex-1 bg-[#C6A15B] py-3 text-xs font-semibold tracking-wider text-[#171717] transition hover:bg-[#171717] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {rescheduleMutation.isPending
                  ? "UPDATING..."
                  : "CONFIRM NEW TIME"}
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

// Appointment Actions
export function AppointmentActions({
  appointment,
}: {
  appointment: Appointment;
}) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const cancelMutation = useCancelAppointment();

  const isUpcoming =
    new Date(appointment.startTime).getTime() > Date.now();

  const canManage =
    isUpcoming &&
    ["PENDING", "CONFIRMED"].includes(appointment.status);

  if (!canManage) return null;

  async function handleCancel() {
    setCancelError("");

    try {
      await cancelMutation.mutateAsync(appointment.id);
      setShowCancelDialog(false);
    } catch (error) {
      setCancelError(getFriendlyError(error));
    }
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3 border-t border-black/10 pt-5">

        <button
          type="button"
          onClick={() => setShowRescheduleDialog(true)}
          className="inline-flex items-center gap-2 border border-[#C6A15B] px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-[#70572F] transition hover:bg-[#171717] hover:text-white"
        >
          <CalendarClock size={16} />
          Reschedule
        </button>

        <button
          type="button"
          onClick={() => {
            setCancelError("");
            setShowCancelDialog(true);
          }}
          className="inline-flex items-center gap-2 border border-red-200 px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-red-700 transition hover:bg-red-50"
        >
          <CalendarX size={16} />
          Cancel Appointment
        </button>

      </div>

      {/* Cancel Confirmation */}
      {showCancelDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="w-full max-w-md bg-[#F7F3ED] p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                Appointment Management
              </p>

              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                aria-label="Close confirmation"
                disabled={cancelMutation.isPending}
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="cancel-title"
              className="mt-5 font-display text-3xl"
            >
              Cancel Appointment?
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500">
              Are you sure you want to cancel your{" "}
              <strong>{appointment.service.name}</strong> appointment
              with{" "}
              <strong>{appointment.staff.user.fullName}</strong>?
            </p>

            <p className="mt-3 text-xs text-gray-500">
              This action will update your appointment status.
            </p>

            {cancelError && (
              <p
                role="alert"
                className="mt-4 border-l-2 border-red-500 bg-red-50 p-3 text-xs text-red-700"
              >
                {cancelError}
              </p>
            )}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                disabled={cancelMutation.isPending}
                className="flex-1 border border-black/20 py-3 text-xs font-semibold tracking-wider disabled:opacity-50"
              >
                KEEP APPOINTMENT
              </button>

              <button
                type="button"
                onClick={() => void handleCancel()}
                disabled={cancelMutation.isPending}
                className="flex-1 bg-red-700 py-3 text-xs font-semibold tracking-wider text-white hover:bg-red-800 disabled:opacity-50"
              >
                {cancelMutation.isPending
                  ? "CANCELLING..."
                  : "CONFIRM CANCEL"}
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Reschedule Dialog */}
      {showRescheduleDialog && (
        <RescheduleDialog
          appointment={appointment}
          onClose={() => setShowRescheduleDialog(false)}
        />
      )}
    </>
  );
}


import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Scissors,
  UserRound,
  Check,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useServices } from "../../hooks/useServices";
import { useStaff } from "../../hooks/useStaff";
import { useSalonSettings } from "../../hooks/useSalonSettings";
import { useAvailableSlots } from "../../hooks/useAvailableSlots";
import { useCreateAppointment } from "../../hooks/useCreateAppointment";

import { photo } from "../../components/home/types";

import type { Service, Stylist } from "../../components/home/types";
import type {
  AvailableSlot,
} from "../../types/appointment";

// Get today's date according to Kabul timezone.
function getKabulToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function formatKabulTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatKabulDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatPrice(
  price: string | number | undefined,
  currency: string
) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    if (status === 401) {
      return "Your session has expired. Please sign in again.";
    }

    if (status === 409) {
      return "This time slot is no longer available. Please choose another time.";
    }

    if (status === 400) {
      return "Please check your booking information and try again.";
    }
  }

  return "Something went wrong. Please try again.";
}

// Main Booking Page
function BookingPage() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const servicesQuery = useServices();
  const staffQuery = useStaff();
  const settingsQuery = useSalonSettings();

  const createAppointment = useCreateAppointment();

  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState(getKabulToday);
  const [selectedSlot, setSelectedSlot] =
    useState<AvailableSlot | null>(null);
  const [customerNotes, setCustomerNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [bookingComplete, setBookingComplete] = useState(false);

  const services = (servicesQuery.data ?? []).filter(
    (service) => service.isActive !== false && service.id
  );

  const staff = (staffQuery.data ?? []).filter(
    (person) => person.isActive !== false
  );

  const selectedService = services.find(
    (service) => String(service.id) === serviceId
  );

  // Only show stylists assigned to the selected service.
  const eligibleStaff = useMemo(
    () =>
      staff.filter((person) =>
        person.staffServices?.some(
          (item) =>
            String(item.service?.id) === serviceId
        )
      ),
    [staff, serviceId]
  );

  const slotsQuery = useAvailableSlots(
    serviceId,
    date,
    staffId || undefined
  );

  const slots = useMemo(
    () =>
      [...(slotsQuery.data ?? [])].sort(
        (a, b) =>
          new Date(a.startTime).getTime() -
          new Date(b.startTime).getTime()
      ),
    [slotsQuery.data]
  );

  const currency = settingsQuery.data?.currency || "USD";

  const selectedSlotKey = selectedSlot
    ? `${selectedSlot.staffId}-${selectedSlot.startTime}`
    : "";

  // Change service
  function selectService(service: Service) {
    if (!service.id) return;

    setServiceId(String(service.id));
    setStaffId("");
    setSelectedSlot(null);
    setErrorMessage("");
  }

  // Change stylist
  function selectStylist(id: string) {
    setStaffId(id);
    setSelectedSlot(null);
    setErrorMessage("");
  }

  // Change date
  function selectDate(value: string) {
    setDate(value);
    setSelectedSlot(null);
    setErrorMessage("");
  }

  // Submit booking
  async function handleBooking() {
    if (!selectedService || !selectedSlot) {
      setErrorMessage(
        "Please select a service and an available appointment time."
      );
      return;
    }

    setErrorMessage("");

    try {
      await createAppointment.mutateAsync({
        serviceId: String(selectedService.id),
        staffId: selectedSlot.staffId,
        startTime: selectedSlot.startTime,
        ...(customerNotes.trim()
          ? { customerNotes: customerNotes.trim() }
          : {}),
      });

      setBookingComplete(true);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  // Booking success screen
  if (bookingComplete && selectedService && selectedSlot) {
    return (
      <main className="min-h-screen bg-[#F7F3ED] px-5 py-16">
        <div className="mx-auto max-w-xl border border-black/10 bg-white p-8 text-center shadow-sm sm:p-12">

          <div className="mx-auto grid h-16 w-16 place-items-center border border-[#C6A15B] text-[#927342]">
            <Check size={32} />
          </div>

          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            THE ELEGANCE EXPERIENCE
          </p>

          <h1 className="mt-4 font-display text-4xl">
            Your Request Is Submitted
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-500">
            Thank you for choosing Elegance Hair Studio.
            Your appointment request has been successfully submitted
            and is awaiting confirmation.
          </p>

          <div className="mt-8 border border-black/10 p-5 text-left">
            <p className="text-[10px] uppercase tracking-wider text-[#927342]">
              Booking Summary
            </p>

            <h2 className="mt-3 font-display text-2xl">
              {selectedService.name}
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              {selectedSlot.staffName}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {formatKabulDate(selectedSlot.startTime)}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {formatKabulTime(selectedSlot.startTime)}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4">
              <span className="text-xs text-gray-500">
                Appointment Status
              </span>

              <span className="border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-semibold text-amber-700">
                PENDING
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Price</span>
              <strong>
                {formatPrice(selectedService.price, currency)}
              </strong>
            </div>
          </div>

          <Link
            to="/customer/dashboard"
            className="mt-8 flex items-center justify-center gap-3 bg-[#171717] px-7 py-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#C6A15B] hover:text-[#171717]"
          >
            View My Appointments
            <ArrowRight size={16} />
          </Link>

          <Link
            to="/"
            className="mt-5 inline-block text-xs text-gray-500 hover:text-[#927342]"
          >
            Return to Homepage
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#171717]">

      {/* Header */}
      <header className="border-b border-white/10 bg-[#171717] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link to="/" className="font-display text-2xl tracking-wider">
            ELEGANCE<span className="text-[#C6A15B]">.</span>
            <span className="block text-[8px] tracking-[0.4em]">
              HAIR STUDIO
            </span>
          </Link>

          <Link
            to="/customer/dashboard"
            className="flex items-center gap-2 text-xs text-white/70 transition hover:text-[#C6A15B]"
          >
            <ArrowLeft size={15} />
            My Dashboard
          </Link>
        </div>
      </header>

      {/* Page Heading */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-14">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
          Your Moment Awaits
        </p>

        <h1 className="mt-4 font-display text-5xl sm:text-6xl">
          Book Your <em className="text-[#927342]">Appointment.</em>
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-7 text-gray-500">
          Choose your preferred treatment, stylist, date and time.
          We look forward to welcoming you.
        </p>

        <p className="mt-3 text-xs text-gray-400">
          Booking for {user?.fullName}
        </p>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 pb-20 lg:grid-cols-[1fr_330px]">

        {/* Booking Form */}
        <div className="min-w-0 space-y-8">

          {/* 01 - Service */}
          <section className="border border-black/10 bg-white p-6 sm:p-8">
            <div className="mb-7 flex items-center gap-4">
              <span className="font-display text-3xl text-[#C6A15B]">
                01
              </span>

              <div>
                <h2 className="font-display text-2xl">
                  Choose Your Service
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Select the treatment you would like to enjoy.
                </p>
              </div>
            </div>

            {servicesQuery.isLoading ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Loading services...
              </p>
            ) : servicesQuery.isError ? (
              <p className="py-8 text-center text-sm text-red-600">
                Unable to load services. Please refresh the page.
              </p>
            ) : services.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No active services are currently available.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {services.map((service) => {
                  const selected =
                    String(service.id) === serviceId;

                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => selectService(service)}
                      aria-pressed={selected}
                      className={`flex flex-col border text-left transition ${
                        selected
                          ? "border-[#C6A15B] bg-[#F7F3ED]"
                          : "border-black/10 bg-white hover:border-[#C6A15B]"
                      }`}
                    >
                      <div className="relative h-36 w-full overflow-hidden bg-[#E9E2D8]">
                        <img
                          src={
                            service.imageUrl ||
                            service.image ||
                            photo("photo-1522337360788-8b13dee7a37e")
                          }
                          alt={service.name ?? "Salon service"}
                          className="h-full w-full object-cover"
                        />

                        {selected && (
                          <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center bg-[#C6A15B] text-[#171717]">
                            <Check size={16} />
                          </span>
                        )}
                      </div>

                      <div className="flex w-full flex-1 flex-col p-5">
                        <h3 className="font-display text-xl">
                          {service.name ?? service.title}
                        </h3>

                        <p className="mt-2 min-h-10 text-xs leading-6 text-gray-500">
                          {service.description}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/10 pt-4">
                          <span className="text-xs font-semibold text-[#927342]">
                            {formatPrice(service.price, currency)}
                          </span>

                          <span className="text-[10px] text-gray-500">
                            {service.durationMinutes
                              ? `${service.durationMinutes} min`
                              : service.duration ?? ""}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 02 - Stylist */}
          {serviceId && (
            <section className="border border-black/10 bg-white p-6 sm:p-8">
              <div className="mb-7 flex items-center gap-4">
                <span className="font-display text-3xl text-[#C6A15B]">
                  02
                </span>

                <div>
                  <h2 className="font-display text-2xl">
                    Choose Your Stylist
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Choose a preferred artist or let us find one for you.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">

                {/* Any Available Stylist */}
                <button
                  type="button"
                  onClick={() => selectStylist("")}
                  aria-pressed={staffId === ""}
                  className={`flex items-center gap-4 border p-4 text-left transition ${
                    staffId === ""
                      ? "border-[#C6A15B] bg-[#F7F3ED]"
                      : "border-black/10 hover:border-[#C6A15B]"
                  }`}
                >
                  <div className="grid h-14 w-14 flex-shrink-0 place-items-center bg-[#171717] text-[#C6A15B]">
                    <Sparkles size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display text-lg">
                      Any Available Stylist
                    </h3>

                    <p className="mt-1 text-[10px] leading-5 text-gray-500">
                      Match me with an available professional.
                    </p>
                  </div>

                  {staffId === "" && (
                    <Check className="ml-auto flex-shrink-0 text-[#927342]" size={18} />
                  )}
                </button>

                {staffQuery.isLoading ? (
                  <p className="p-4 text-xs text-gray-500">
                    Loading stylists...
                  </p>
                ) : staffQuery.isError ? (
                  <p className="p-4 text-xs text-red-600">
                    Unable to load stylists.
                  </p>
                ) : (
                  eligibleStaff.map((person: Stylist) => {
                    const selected = staffId === person.id;

                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => selectStylist(person.id)}
                        aria-pressed={selected}
                        className={`flex items-center gap-4 border p-4 text-left transition ${
                          selected
                            ? "border-[#C6A15B] bg-[#F7F3ED]"
                            : "border-black/10 hover:border-[#C6A15B]"
                        }`}
                      >
                        <div className="h-14 w-14 flex-shrink-0 overflow-hidden bg-[#E9E2D8]">
                          <img
                            src={
                              person.profileImage ||
                              photo("photo-1580489944761-15a19d654956")
                            }
                            alt={person.user.fullName}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-display text-lg">
                            {person.user.fullName}
                          </h3>

                          <p className="mt-1 text-[10px] text-gray-500">
                            Professional Stylist
                          </p>
                        </div>

                        {selected && (
                          <Check
                            className="ml-auto flex-shrink-0 text-[#927342]"
                            size={18}
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {staffQuery.isSuccess &&
                eligibleStaff.length === 0 && (
                  <p className="mt-4 text-xs text-gray-500">
                    No individual stylist profiles are available for this
                    service. You can still choose Any Available Stylist.
                  </p>
                )}
            </section>
          )}

          {/* 03 - Date and Time */}
          {serviceId && (
            <section className="border border-black/10 bg-white p-6 sm:p-8">
              <div className="mb-7 flex items-center gap-4">
                <span className="font-display text-3xl text-[#C6A15B]">
                  03
                </span>

                <div>
                  <h2 className="font-display text-2xl">
                    Date & Time
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Select an available appointment time.
                  </p>
                </div>
              </div>

              <label
                htmlFor="booking-date"
                className="mb-3 block text-[10px] font-semibold uppercase tracking-wider"
              >
                Appointment Date
              </label>

              <input
                id="booking-date"
                type="date"
                min={getKabulToday()}
                value={date}
                onChange={(event) => selectDate(event.target.value)}
                className="h-12 w-full max-w-sm border border-black/15 bg-[#F7F3ED] px-4 text-sm outline-none focus:border-[#C6A15B]"
              />

              <div className="mt-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider">
                    Available Time Slots
                  </p>

                  <span className="text-[10px] text-gray-400">
                    Kabul Time (UTC+4:30)
                  </span>
                </div>

                {slotsQuery.isLoading ? (
                  <div className="flex items-center gap-3 py-8 text-sm text-gray-500">
                    <LoaderCircle className="animate-spin" size={18} />
                    Finding available times...
                  </div>
                ) : slotsQuery.isError ? (
                  <div className="mt-4 border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                    Unable to load available slots.

                    <button
                      type="button"
                      onClick={() => void slotsQuery.refetch()}
                      className="ml-3 font-semibold underline"
                    >
                      Try again
                    </button>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="mt-4 border border-black/10 bg-[#F7F3ED] p-6 text-center">
                    <CalendarDays
                      className="mx-auto text-[#C6A15B]"
                      size={29}
                    />

                    <p className="mt-3 text-sm text-gray-600">
                      No available appointments on this date.
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      Please choose another date.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {slots.map((slot) => {
                      const key = `${slot.staffId}-${slot.startTime}`;
                      const selected = selectedSlotKey === key;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSelectedSlot(slot);
                            setErrorMessage("");
                          }}
                          aria-pressed={selected}
                          className={`flex min-h-16 flex-col items-center justify-center border px-2 py-3 transition ${
                            selected
                              ? "border-[#C6A15B] bg-[#171717] text-white"
                              : "border-black/10 bg-[#F7F3ED] hover:border-[#C6A15B]"
                          }`}
                        >
                          <span className="flex items-center gap-1 text-sm font-semibold">
                            {selected && <Check size={13} />}
                            {formatKabulTime(slot.startTime)}
                          </span>

                          {staffId === "" && (
                            <span className={`mt-1 text-[9px] ${
                              selected ? "text-white/65" : "text-gray-500"
                            }`}>
                              {slot.staffName}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 04 - Notes */}
          {selectedSlot && (
            <section className="border border-black/10 bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-4">
                <span className="font-display text-3xl text-[#C6A15B]">
                  04
                </span>

                <div>
                  <h2 className="font-display text-2xl">
                    Additional Details
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Share any preferences with your stylist.
                  </p>
                </div>
              </div>

              <label
                htmlFor="customer-notes"
                className="mb-3 block text-[10px] font-semibold uppercase tracking-wider"
              >
                Your Notes (Optional)
              </label>

              <textarea
                id="customer-notes"
                rows={4}
                maxLength={500}
                value={customerNotes}
                onChange={(event) =>
                  setCustomerNotes(event.target.value)
                }
                placeholder="Tell us about your preferences..."
                className="w-full resize-y border border-black/15 bg-[#F7F3ED] p-4 text-sm outline-none transition focus:border-[#C6A15B]"
              />

              <p className="mt-2 text-right text-[10px] text-gray-400">
                {customerNotes.length}/500
              </p>
            </section>
          )}

          {/* Error */}
          {errorMessage && (
            <p
              role="alert"
              className="border-l-2 border-red-500 bg-red-50 p-4 text-xs leading-6 text-red-700"
            >
              {errorMessage}
            </p>
          )}

          {/* Confirm */}
          {selectedSlot && (
            <button
              type="button"
              onClick={() => void handleBooking()}
              disabled={createAppointment.isPending}
              className="flex w-full items-center justify-between bg-[#C6A15B] px-7 py-5 text-xs font-bold uppercase tracking-wider text-[#171717] transition hover:bg-[#171717] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createAppointment.isPending
                ? "CONFIRMING YOUR APPOINTMENT..."
                : "CONFIRM APPOINTMENT"}

              {createAppointment.isPending ? (
                <LoaderCircle className="animate-spin" size={19} />
              ) : (
                <ArrowRight size={19} />
              )}
            </button>
          )}

        </div>

        {/* Booking Summary */}
        <aside className="h-fit border border-black/10 bg-white p-6 lg:sticky lg:top-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#927342]">
            Your Selection
          </p>

          <h2 className="mt-3 font-display text-2xl">
            Booking Summary
          </h2>

          <div className="mt-6 space-y-5 border-y border-black/10 py-6">

            <div className="flex items-start gap-3">
              <Scissors className="mt-1 text-[#C6A15B]" size={18} />

              <div>
                <p className="text-[9px] uppercase tracking-wider text-gray-400">
                  Service
                </p>

                <p className="mt-1 text-sm">
                  {selectedService?.name ?? "Not selected"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserRound className="mt-1 text-[#C6A15B]" size={18} />

              <div>
                <p className="text-[9px] uppercase tracking-wider text-gray-400">
                  Stylist
                </p>

                <p className="mt-1 text-sm">
                  {selectedSlot
                    ? selectedSlot.staffName
                    : staffId
                      ? eligibleStaff.find((person) => person.id === staffId)?.user.fullName
                      : "Any Available Stylist"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-1 text-[#C6A15B]" size={18} />

              <div>
                <p className="text-[9px] uppercase tracking-wider text-gray-400">
                  Date
                </p>

                <p className="mt-1 text-sm">
                  {selectedSlot
                    ? formatKabulDate(selectedSlot.startTime)
                    : date}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 text-[#C6A15B]" size={18} />

              <div>
                <p className="text-[9px] uppercase tracking-wider text-gray-400">
                  Time
                </p>

                <p className="mt-1 text-sm">
                  {selectedSlot
                    ? formatKabulTime(selectedSlot.startTime)
                    : "Not selected"}
                </p>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-between py-5">
            <span className="text-xs text-gray-500">
              Estimated Price
            </span>

            <strong className="font-display text-2xl text-[#927342]">
              {selectedService
                ? formatPrice(selectedService.price, currency)
                : "—"}
            </strong>
          </div>

          {selectedService?.durationMinutes && (
            <p className="text-[10px] text-gray-400">
              Estimated duration: {selectedService.durationMinutes} minutes
            </p>
          )}

          <p className="mt-5 border-t border-black/10 pt-5 text-[10px] leading-6 text-gray-400">
            Your appointment will be submitted for confirmation.
            You can manage your booking from your customer dashboard.
          </p>
        </aside>

      </div>

      <footer className="bg-[#171717] px-6 py-7 text-center text-[9px] tracking-wider text-white/50">
        © {new Date().getFullYear()} ELEGANCE HAIR STUDIO
      </footer>

    </main>
  );
}

export default BookingPage;

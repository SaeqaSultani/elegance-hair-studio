import { CalendarDays, Clock3, Coffee, RefreshCw } from "lucide-react";
import { Link } from "react-router";
import StaffSidebar from "../../components/staff/StaffSidebar";
import { useMyStaffProfile } from "../../hooks/useMyStaffProfile";
import { useStaffWorkingHours } from "../../hooks/useStaffWorkingHours";
import { useStaffTimeOffs } from "../../hooks/useStaffTimeOffs";

const weekDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatMinute(minute: number) {
  if (minute === 1440) return "12:00 AM";
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2020, 0, 1, hours, minutes)));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kabul",
  }).format(new Date(value));
}

function StaffWorkingHoursPage() {
  const profileQuery = useMyStaffProfile();
  const staffId = profileQuery.data?.id;
  const workingHoursQuery = useStaffWorkingHours(staffId);
  const timeOffQuery = useStaffTimeOffs(staffId);
  const workingHoursByDay = new Map(
    (workingHoursQuery.data ?? []).map((workingHour) => [
      workingHour.dayOfWeek,
      workingHour,
    ])
  );

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#171717]">
      <header className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-7xl items-center px-6 py-5">
          <Link to="/" className="font-display text-2xl tracking-wider">
            ELEGANCE<span className="text-[#C6A15B]">.</span>
            <span className="block text-[8px] tracking-[0.4em]">
              HAIR STUDIO
            </span>
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[230px_1fr]">
        <StaffSidebar activeItem="working-hours" />

        <main className="min-w-0">
          <section className="mb-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
              Staff Schedule
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl">
              My Working Hours
            </h1>
            <p className="mt-3 text-sm text-gray-500">
              Your weekly schedule, breaks, and planned time away.
            </p>
          </section>

          {profileQuery.isLoading && (
            <div className="border border-black/10 bg-white p-10 text-center">
              <p className="text-sm text-gray-500">Loading your profile...</p>
            </div>
          )}

          {profileQuery.isError && !profileQuery.data && (
            <div className="border border-red-200 bg-white px-6 py-10 text-center">
              <p role="alert" className="text-sm text-red-700">
                Unable to load your staff profile.
              </p>
              <button
                type="button"
                onClick={() => void profileQuery.refetch()}
                disabled={profileQuery.isFetching}
                className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs disabled:opacity-50"
              >
                <RefreshCw size={14} aria-hidden="true" />
                {profileQuery.isFetching ? "Retrying..." : "Try again"}
              </button>
            </div>
          )}

          {staffId && (
            <>
              <section className="mb-9">
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                      Weekly schedule
                    </p>
                    <h2 className="mt-2 font-display text-3xl">
                      Working Hours
                    </h2>
                  </div>
                  <span className="hidden text-xs text-gray-500 sm:block">
                    Read only
                  </span>
                </div>

                {workingHoursQuery.isLoading && (
                  <div className="space-y-3">
                    {weekDays.map((day) => (
                      <div
                        key={day}
                        className="h-20 animate-pulse border border-black/10 bg-white"
                      />
                    ))}
                  </div>
                )}

                {workingHoursQuery.isError && !workingHoursQuery.data && (
                  <div className="border border-red-200 bg-white px-6 py-10 text-center">
                    <p role="alert" className="text-sm text-red-700">
                      Unable to load your working hours.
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

                {workingHoursQuery.data &&
                  workingHoursQuery.data.length === 0 && (
                    <div className="border border-black/10 bg-white px-6 py-10 text-center">
                      <Clock3
                        size={34}
                        className="mx-auto text-[#C6A15B]"
                        aria-hidden="true"
                      />
                      <p className="mt-4 text-sm text-gray-500">
                        Your weekly working hours have not been set yet.
                      </p>
                    </div>
                  )}

                {workingHoursQuery.data &&
                  workingHoursQuery.data.length > 0 && (
                    <div className="space-y-2">
                      {weekDays.map((day, dayOfWeek) => {
                        const workingHour = workingHoursByDay.get(dayOfWeek);
                        const isAvailable =
                          workingHour?.isAvailable === true;

                        return (
                          <article
                            key={day}
                            className="flex flex-col gap-3 border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                          >
                            <div className="flex items-center gap-3">
                              <CalendarDays
                                size={17}
                                className="text-[#C6A15B]"
                                aria-hidden="true"
                              />
                              <h3 className="font-medium">{day}</h3>
                            </div>
                            {!isAvailable || !workingHour ? (
                              <span className="w-fit border border-stone-200 bg-stone-100 px-3 py-1.5 text-xs text-gray-500">
                                Day off
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                                <span className="inline-flex items-center gap-2">
                                  <Clock3
                                    size={14}
                                    className="text-[#927342]"
                                    aria-hidden="true"
                                  />
                                  {formatMinute(workingHour.startMinute)} –{" "}
                                  {formatMinute(workingHour.endMinute)}
                                </span>
                                {workingHour.breakStartMinute !== null &&
                                  workingHour.breakEndMinute !== null && (
                                    <span className="inline-flex items-center gap-2 text-gray-500">
                                      <Coffee
                                        size={14}
                                        className="text-[#927342]"
                                        aria-hidden="true"
                                      />
                                      Break{" "}
                                      {formatMinute(
                                        workingHour.breakStartMinute
                                      )}{" "}
                                      –{" "}
                                      {formatMinute(
                                        workingHour.breakEndMinute
                                      )}
                                    </span>
                                  )}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
              </section>

              <section>
                <div className="mb-4">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
                    Planned absence
                  </p>
                  <h2 className="mt-2 font-display text-3xl">My Time Off</h2>
                </div>

                {timeOffQuery.isLoading && (
                  <div className="space-y-3">
                    <div className="h-24 animate-pulse border border-black/10 bg-white" />
                    <div className="h-24 animate-pulse border border-black/10 bg-white" />
                  </div>
                )}

                {timeOffQuery.isError && !timeOffQuery.data && (
                  <div className="border border-red-200 bg-white px-6 py-10 text-center">
                    <p role="alert" className="text-sm text-red-700">
                      Unable to load your time off records.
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
                  <div className="border border-black/10 bg-white px-6 py-10 text-center">
                    <p className="text-sm text-gray-500">
                      You have no time off records.
                    </p>
                  </div>
                )}

                {timeOffQuery.data && timeOffQuery.data.length > 0 && (
                  <div className="space-y-3">
                    {timeOffQuery.data.map((timeOff) => (
                      <article
                        key={timeOff.id}
                        className="border border-black/10 bg-white p-5"
                      >
                        <div className="flex items-center gap-2 text-[#927342]">
                          <CalendarDays size={15} aria-hidden="true" />
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                            Time off
                          </p>
                        </div>
                        <p className="mt-3 text-sm font-medium">
                          {formatDateTime(timeOff.startDateTime)}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          through {formatDateTime(timeOff.endDateTime)}
                        </p>
                        {timeOff.reason && (
                          <p className="mt-3 border-l-2 border-[#C6A15B] pl-3 text-sm leading-6 text-gray-600">
                            {timeOff.reason}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default StaffWorkingHoursPage;

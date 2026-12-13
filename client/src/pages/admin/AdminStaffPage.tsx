import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  Check,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Scissors,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from "lucide-react";
import type { ManagedStaff } from "../../types/staff";
import type { Service } from "../../components/home/types";
import { useAdminStaff } from "../../hooks/useAdminStaff";
import { useSaveAdminStaff } from "../../hooks/useSaveAdminStaff";
import { useSetAdminStaffActive } from "../../hooks/useSetAdminStaffActive";
import { useAssignAdminStaffServices } from "../../hooks/useAssignAdminStaffServices";
import { useServices } from "../../hooks/useServices";

type StaffFilter = "ALL" | "ACTIVE" | "INACTIVE";
type StaffDraft = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  bio: string;
  profileImage: string;
};

type StaffApiError = {
  message?: string;
  errors?: {
    fieldErrors?: Record<string, string[]>;
  };
};

type ActiveServiceChoice = Service & {
  id: string;
  name: string;
};

const emptyDraft: StaffDraft = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  bio: "",
  profileImage: "",
};

function isStaffActive(staff: ManagedStaff) {
  return staff.isActive && staff.user.isActive;
}

function getStaffErrorMessage(error: unknown) {
  if (isAxiosError<StaffApiError>(error)) {
    const data = error.response?.data;
    const validationMessage = data?.errors?.fieldErrors
      ? Object.values(data.errors.fieldErrors).flat().find(Boolean)
      : undefined;

    return (
      validationMessage ||
      data?.message ||
      "The staff member could not be saved. Check the details and try again."
    );
  }

  if (error instanceof Error) return error.message;
  return "The staff member could not be saved. Please try again.";
}

function StaffCard({
  staff,
  onEdit,
  onToggleActive,
  isUpdating,
}: {
  staff: ManagedStaff;
  onEdit: (staff: ManagedStaff) => void;
  onToggleActive: (staff: ManagedStaff) => void;
  isUpdating: boolean;
}) {
  const active = isStaffActive(staff);
  const activeServices = staff.staffServices.filter(
    ({ service }) => service.isActive
  );

  return (
    <article className="flex h-full flex-col border border-black/10 bg-white p-5 transition hover:border-[#C6A15B]/60 hover:shadow-sm">
      <div className="flex items-start gap-4">
        {staff.profileImage ? (
          <img
            src={staff.profileImage}
            alt=""
            className="h-16 w-16 shrink-0 rounded-full bg-[#F1EEE8] object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F3E8D2] text-[#927342]">
            <UserRound size={25} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl text-[#171717]">
              {staff.user.fullName}
            </h2>
            <span
              className={`border px-2 py-1 text-[9px] font-semibold ${
                active
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-stone-200 bg-stone-100 text-stone-600"
              }`}
            >
              {active ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="mt-2 flex items-center gap-2 break-all text-[11px] text-gray-500">
            <Mail size={13} className="shrink-0" aria-hidden="true" />
            {staff.user.email}
          </p>
          {staff.user.phone && (
            <p className="mt-1 flex items-center gap-2 text-[11px] text-gray-500">
              <Phone size={13} className="shrink-0" aria-hidden="true" />
              {staff.user.phone}
            </p>
          )}
        </div>
      </div>

      <p className="mt-5 min-h-10 text-xs leading-5 text-gray-500">
        {staff.bio || "No profile description provided."}
      </p>

      <div className="mt-4 border-t border-black/10 pt-4">
        <p className="text-[10px] uppercase tracking-wider text-[#927342]">
          Services
        </p>
        {activeServices.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {activeServices.map(({ service }) => (
              <span
                key={service.id}
                className="border border-black/10 bg-[#FAF8F4] px-2 py-1 text-[10px] text-gray-600"
              >
                {service.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-gray-500">
            No active services assigned
          </p>
        )}
        {staff.staffServices.some(({ service }) => !service.isActive) && (
          <p className="mt-2 text-[10px] text-gray-400">
            Some assigned services are inactive.
          </p>
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-black/10 pt-4">
        <button
          type="button"
          onClick={() => onEdit(staff)}
          className="inline-flex items-center gap-2 border border-black/15 px-3 py-2.5 text-xs transition hover:bg-[#F7F3ED]"
        >
          <Scissors size={14} aria-hidden="true" />
          Manage profile
        </button>
        <button
          type="button"
          onClick={() => onToggleActive(staff)}
          disabled={isUpdating}
          className={`inline-flex items-center gap-2 border px-3 py-2.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
            active
              ? "border-red-200 text-red-600 hover:bg-red-50"
              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          }`}
        >
          {active ? (
            <UserRoundX size={14} aria-hidden="true" />
          ) : (
            <UserRoundCheck size={14} aria-hidden="true" />
          )}
          {active ? "Deactivate" : "Reactivate"}
        </button>
      </div>
    </article>
  );
}

function StaffFormDialog({
  staff,
  draft,
  setDraft,
  services,
  servicesLoading,
  servicesError,
  selectedServiceIds,
  setSelectedServiceIds,
  profileError,
  assignmentError,
  isSaving,
  isAssigning,
  onClose,
  onSaveProfile,
  onAssignServices,
}: {
  staff: ManagedStaff | null;
  draft: StaffDraft;
  setDraft: (draft: StaffDraft) => void;
  services: ActiveServiceChoice[];
  servicesLoading: boolean;
  servicesError: boolean;
  selectedServiceIds: string[];
  setSelectedServiceIds: (serviceIds: string[]) => void;
  profileError: string | null;
  assignmentError: string | null;
  isSaving: boolean;
  isAssigning: boolean;
  onClose: () => void;
  onSaveProfile: (event: FormEvent<HTMLFormElement>) => void;
  onAssignServices: (event: FormEvent<HTMLFormElement>) => void;
}) {
  function updateField(field: keyof StaffDraft, value: string) {
    setDraft({ ...draft, [field]: value });
  }

  function toggleService(serviceId: string) {
    setSelectedServiceIds(
      selectedServiceIds.includes(serviceId)
        ? selectedServiceIds.filter((id) => id !== serviceId)
        : [...selectedServiceIds, serviceId]
    );
  }

  const canAssignServices = staff ? isStaffActive(staff) : false;
  const canClose = !isSaving && !isAssigning;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && canClose) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-form-title"
        className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-black/10 bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-black/10 bg-white p-5 sm:p-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
              Staff Details
            </p>
            <h2 id="staff-form-title" className="mt-2 font-display text-3xl">
              {staff ? "Manage Staff Member" : "Add a Staff Member"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={!canClose}
            aria-label="Close form"
            className="p-2 text-gray-500 transition hover:bg-[#F7F3ED] hover:text-[#171717] disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <form onSubmit={onSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium">
                  Full name <span className="text-red-600">*</span>
                </span>
                <input
                  required
                  minLength={2}
                  value={draft.fullName}
                  onChange={(event) =>
                    updateField("fullName", event.target.value)
                  }
                  className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                  placeholder="Staff member name"
                />
              </label>

              {staff ? (
                <div>
                  <span className="mb-1.5 block text-xs font-medium">
                    Email
                  </span>
                  <p className="border border-black/10 bg-[#FAF8F4] px-3 py-3 text-sm text-gray-600">
                    {staff.user.email}
                  </p>
                </div>
              ) : (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium">
                    Email <span className="text-red-600">*</span>
                  </span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={draft.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                    placeholder="name@example.com"
                  />
                </label>
              )}
            </div>

            {!staff && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium">
                  Temporary password <span className="text-red-600">*</span>
                </span>
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={draft.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                  placeholder="At least 8 characters"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Phone <span className="text-gray-400">(optional)</span>
              </span>
              <input
                type="tel"
                value={draft.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="Phone number"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">Bio</span>
              <textarea
                rows={3}
                maxLength={500}
                value={draft.bio}
                onChange={(event) => updateField("bio", event.target.value)}
                className="w-full resize-y border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="A short introduction"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Profile image URL <span className="text-gray-400">(optional)</span>
              </span>
              <input
                type="url"
                value={draft.profileImage}
                onChange={(event) =>
                  updateField("profileImage", event.target.value)
                }
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="https://example.com/profile.jpg"
              />
              {staff?.profileImage && (
                <span className="mt-1 block text-[10px] text-gray-500">
                  Leave blank to keep the current image.
                </span>
              )}
            </label>

            {profileError && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {profileError}
              </p>
            )}

            <div className="flex justify-end border-t border-black/10 pt-4">
              <button
                type="submit"
                disabled={isSaving || isAssigning}
                className="inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && (
                  <RefreshCw size={14} className="animate-spin" aria-hidden="true" />
                )}
                {isSaving
                  ? "Saving..."
                  : staff
                    ? "Save profile"
                    : "Create account"}
              </button>
            </div>
          </form>

          {staff && (
            <form
              onSubmit={onAssignServices}
              className="border-t border-black/10 pt-5"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#927342]">
                  Assignments
                </p>
                <h3 className="mt-1 font-display text-2xl">
                  Services this staff member can provide
                </h3>
                <p className="mt-1 text-[11px] text-gray-500">
                  Select at least one active service.
                </p>
              </div>

                {!canAssignServices && (
                  <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    Reactivate this staff account before changing its service
                    assignments.
                  </p>
                )}

              {servicesError ? (
                <p className="mt-4 text-xs text-red-700">
                  Unable to load active services. Close this form and try again.
                </p>
              ) : servicesLoading ? (
                <div className="mt-4 h-20 animate-pulse bg-[#F1EEE8]" />
              ) : services.length === 0 ? (
                <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No active services are available to assign.
                </p>
              ) : (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {services.map((service) => {
                    const checked = selectedServiceIds.includes(service.id);

                    return (
                      <label
                        key={service.id}
                        className={`flex cursor-pointer items-start gap-3 border p-3 transition ${
                          checked
                            ? "border-[#C6A15B] bg-[#F3E8D2]/50"
                            : "border-black/10 hover:bg-[#FAF8F4]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!canAssignServices || isAssigning}
                          onChange={() => toggleService(service.id)}
                          className="mt-0.5 accent-[#927342] disabled:cursor-not-allowed"
                        />
                        <span className="text-xs">{service.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {assignmentError && (
                <p
                  role="alert"
                  className="mt-3 border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                >
                  {assignmentError}
                </p>
              )}

              {staff.staffServices.some(({ service }) => !service.isActive) && (
                <p className="mt-3 text-[10px] text-gray-500">
                  Inactive services cannot be newly assigned. Existing
                  inactive assignments will be replaced when you save.
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={
                    isAssigning ||
                    isSaving ||
                    !canAssignServices ||
                    servicesLoading ||
                    servicesError ||
                    services.length === 0
                  }
                  className="inline-flex items-center gap-2 border border-[#C6A15B] px-5 py-3 text-xs font-medium transition hover:bg-[#F7F3ED] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAssigning && (
                    <RefreshCw size={14} className="animate-spin" aria-hidden="true" />
                  )}
                  {isAssigning ? "Saving..." : "Save services"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function AdminStaffPage() {
  const [filter, setFilter] = useState<StaffFilter>("ALL");
  const [search, setSearch] = useState("");
  const [staffToEdit, setStaffToEdit] = useState<ManagedStaff | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<StaffDraft>(emptyDraft);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [staffNotice, setStaffNotice] = useState<string | null>(null);
  const [staffActionError, setStaffActionError] = useState<string | null>(null);

  const {
    data: staffMembers = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAdminStaff();
  const servicesQuery = useServices();
  const saveStaff = useSaveAdminStaff();
  const setStaffActive = useSetAdminStaffActive();
  const assignServices = useAssignAdminStaffServices();

  const activeServices = (servicesQuery.data ?? []).filter(
    (service): service is ActiveServiceChoice =>
      Boolean(service.id && service.name && service.isActive !== false)
  );

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return staffMembers.filter((staff) => {
      const active = isStaffActive(staff);
      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && active) ||
        (filter === "INACTIVE" && !active);
      const matchesSearch =
        !term ||
        staff.user.fullName.toLocaleLowerCase().includes(term) ||
        staff.user.email.toLocaleLowerCase().includes(term) ||
        staff.bio?.toLocaleLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [filter, search, staffMembers]);

  function openCreateForm() {
    setStaffToEdit(null);
    setDraft(emptyDraft);
    setSelectedServiceIds([]);
    setProfileError(null);
    setAssignmentError(null);
    setStaffNotice(null);
    setIsFormOpen(true);
  }

  function openEditForm(staff: ManagedStaff) {
    setStaffToEdit(staff);
    setDraft({
      fullName: staff.user.fullName,
      email: staff.user.email,
      password: "",
      phone: staff.user.phone || "",
      bio: staff.bio || "",
      profileImage: staff.profileImage || "",
    });
    setSelectedServiceIds(
      staff.staffServices
        .filter(({ service }) => service.isActive)
        .map(({ serviceId }) => serviceId)
    );
    setProfileError(null);
    setAssignmentError(null);
    setStaffNotice(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    if (saveStaff.isPending || assignServices.isPending) return;
    setIsFormOpen(false);
    setProfileError(null);
    setAssignmentError(null);
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError(null);

    const fullName = draft.fullName.trim();
    if (fullName.length < 2) {
      setProfileError("Name must contain at least 2 characters.");
      return;
    }

    try {
      if (staffToEdit) {
        await saveStaff.mutateAsync({
          kind: "update",
          staffId: staffToEdit.id,
          payload: {
            fullName,
            phone: draft.phone.trim(),
            bio: draft.bio.trim(),
            ...(draft.profileImage.trim()
              ? { profileImage: draft.profileImage.trim() }
              : {}),
          },
        });
        setStaffNotice("Staff profile updated.");
      } else {
        await saveStaff.mutateAsync({
          kind: "create",
          payload: {
            fullName,
            email: draft.email.trim(),
            password: draft.password,
            ...(draft.phone.trim() ? { phone: draft.phone.trim() } : {}),
            ...(draft.bio.trim() ? { bio: draft.bio.trim() } : {}),
            ...(draft.profileImage.trim()
              ? { profileImage: draft.profileImage.trim() }
              : {}),
          },
        });
        setStaffNotice("Staff account created successfully.");
        setIsFormOpen(false);
      }
    } catch (error) {
      setProfileError(getStaffErrorMessage(error));
    }
  }

  async function handleAssignServices(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAssignmentError(null);

    if (!staffToEdit) return;
    if (selectedServiceIds.length === 0) {
      setAssignmentError("Select at least one active service.");
      return;
    }

    try {
      await assignServices.mutateAsync({
        staffId: staffToEdit.id,
        serviceIds: selectedServiceIds,
      });
      setStaffNotice("Staff services updated.");
      setAssignmentError(null);
    } catch (error) {
      setAssignmentError(getStaffErrorMessage(error));
    }
  }

  function handleToggleActive(staff: ManagedStaff) {
    const isActive = isStaffActive(staff);
    if (
      isActive &&
      !window.confirm(
        `Deactivate ${staff.user.fullName}? Their account will no longer be able to sign in or receive new bookings.`
      )
    ) {
      return;
    }

    setStaffActionError(null);
    setStaffNotice(null);
    setStaffActive.mutate(
      { staffId: staff.id, isActive: !isActive },
      {
        onSuccess: () => {
          setStaffNotice(
            isActive
              ? "Staff member deactivated."
              : "Staff member reactivated."
          );
        },
        onError: (error) => {
          setStaffActionError(getStaffErrorMessage(error));
        },
      }
    );
  }

  const activeCount = staffMembers.filter(isStaffActive).length;
  const inactiveCount = staffMembers.length - activeCount;

  return (
    <main className="min-w-0">
      <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            Salon Team
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">
            Staff
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Manage staff accounts, profiles and service assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#171717] px-5 py-3.5 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717]"
        >
          <Plus size={16} aria-hidden="true" />
          Add staff member
        </button>
      </section>

      {staffNotice && (
        <p
          role="status"
          className="mb-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          <Check size={15} aria-hidden="true" />
          {staffNotice}
        </p>
      )}
      {staffActionError && (
        <p
          role="alert"
          className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {staffActionError}
        </p>
      )}

      <section
        aria-label="Staff totals"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <article className="border border-black/10 bg-white p-4">
          <p className="font-display text-2xl">
            {isLoading ? "—" : staffMembers.length.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">All staff</p>
        </article>
        <article className="border border-black/10 bg-white p-4">
          <p className="font-display text-2xl text-emerald-700">
            {isLoading ? "—" : activeCount.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">Active</p>
        </article>
        <article className="col-span-2 border border-black/10 bg-white p-4 sm:col-span-1">
          <p className="font-display text-2xl text-stone-500">
            {isLoading ? "—" : inactiveCount.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">Inactive</p>
        </article>
      </section>

      {servicesQuery.isError && (
        <p
          role="alert"
          className="mb-4 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          Active services could not be loaded. Staff profiles can still be
          managed, but service assignments are unavailable.
        </p>
      )}

      <section className="border border-black/10 bg-white">
        <div className="flex flex-col gap-4 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-display text-2xl">Team Members</h2>
            <p className="mt-1 text-[11px] text-gray-500">
              {isLoading
                ? "Loading staff..."
                : `${filteredStaff.length.toLocaleString("en-US")} shown · ${staffMembers.length.toLocaleString("en-US")} total`}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search staff</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or bio"
              className="w-full border border-black/15 bg-white py-3 pl-9 pr-3 text-xs outline-none transition placeholder:text-gray-400 focus:border-[#C6A15B]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-black/10 px-4 py-3 sm:px-5">
          {(
            [
              ["ALL", "All staff"],
              ["ACTIVE", "Active"],
              ["INACTIVE", "Inactive"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`border px-3 py-2 text-[10px] transition ${
                filter === value
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-black/10 text-gray-600 hover:bg-[#F7F3ED]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center">
            <p role="alert" className="text-sm text-red-700">
              Unable to load staff members.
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
          <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse bg-[#F1EEE8]"
              />
            ))}
          </div>
        ) : staffMembers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <UserRound
              size={38}
              className="mx-auto text-[#C6A15B]"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-2xl">
              No staff members yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Create a staff account to add a member to the salon team.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 border border-[#C6A15B] px-5 py-3 text-xs transition hover:bg-[#F7F3ED]"
            >
              <Plus size={15} aria-hidden="true" />
              Add your first staff member
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search
              size={32}
              className="mx-auto text-gray-400"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-xl">
              No matching staff members
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try a different name or account status filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {filteredStaff.map((staff) => (
              <StaffCard
                key={staff.id}
                staff={staff}
                onEdit={openEditForm}
                onToggleActive={handleToggleActive}
                isUpdating={setStaffActive.isPending}
              />
            ))}
          </div>
        )}
      </section>

      {isFormOpen && (
        <StaffFormDialog
          staff={staffToEdit}
          draft={draft}
          setDraft={setDraft}
          services={activeServices}
          servicesLoading={servicesQuery.isLoading}
          servicesError={servicesQuery.isError}
          selectedServiceIds={selectedServiceIds}
          setSelectedServiceIds={setSelectedServiceIds}
          profileError={profileError}
          assignmentError={assignmentError}
          isSaving={saveStaff.isPending}
          isAssigning={assignServices.isPending}
          onClose={closeForm}
          onSaveProfile={(event) => void handleSaveProfile(event)}
          onAssignServices={(event) => void handleAssignServices(event)}
        />
      )}
    </main>
  );
}

export default AdminStaffPage;

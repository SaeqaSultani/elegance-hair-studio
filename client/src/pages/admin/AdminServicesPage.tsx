import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  Check,
  Clock3,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  X,
} from "lucide-react";
import type { ManagedService, ServicePayload } from "../../types/service";
import { useAdminServices } from "../../hooks/useAdminServices";
import { useSaveAdminService } from "../../hooks/useSaveAdminService";
import { useSetAdminServiceActive } from "../../hooks/useSetAdminServiceActive";
import { useSalonSettings } from "../../hooks/useSalonSettings";

type ServiceFilter = "ALL" | "ACTIVE" | "INACTIVE";
type ServiceDraft = {
  name: string;
  description: string;
  price: string;
  durationMinutes: string;
  imageUrl: string;
};

const emptyDraft: ServiceDraft = {
  name: "",
  description: "",
  price: "",
  durationMinutes: "",
  imageUrl: "",
};

function formatCurrency(
  price: string | number,
  currency: string | undefined
) {
  if (!currency) return "—";

  const amount = Number(price);
  if (!Number.isFinite(amount)) return `${price} ${currency}`;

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

type ServiceApiError = {
  message?: string;
  errors?: {
    fieldErrors?: Record<string, string[]>;
  };
};

function getServiceErrorMessage(error: unknown) {
  if (isAxiosError<ServiceApiError>(error)) {
    const data = error.response?.data;
    const validationMessage = data?.errors?.fieldErrors
      ? Object.values(data.errors.fieldErrors).flat().find(Boolean)
      : undefined;

    return (
      validationMessage ||
      data?.message ||
      "The service could not be saved. Check the details and try again."
    );
  }

  if (error instanceof Error) return error.message;
  return "The service could not be saved. Please try again.";
}

function ServiceStatus({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold ${
        isActive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-stone-200 bg-stone-100 text-stone-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? "bg-emerald-600" : "bg-stone-400"
        }`}
        aria-hidden="true"
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function ServiceCard({
  service,
  currency,
  onEdit,
  onToggleActive,
  isUpdating,
}: {
  service: ManagedService;
  currency: string | undefined;
  onEdit: (service: ManagedService) => void;
  onToggleActive: (service: ManagedService) => void;
  isUpdating: boolean;
}) {
  return (
    <article className="flex h-full flex-col border border-black/10 bg-white transition hover:border-[#C6A15B]/60 hover:shadow-sm">
      {service.imageUrl ? (
        <img
          src={service.imageUrl}
          alt=""
          className="h-44 w-full bg-[#F1EEE8] object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-44 items-center justify-center bg-[#F1EEE8]">
          <Scissors
            size={32}
            className="text-[#B18A49]"
            aria-hidden="true"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl text-[#171717]">
              {service.name}
            </h2>
            <p className="mt-2 min-h-10 text-xs leading-5 text-gray-500">
              {service.description || "No description provided."}
            </p>
          </div>
          <ServiceStatus isActive={service.isActive} />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
          <p className="font-display text-xl text-[#171717]">
            {formatCurrency(service.price, currency)}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <Clock3 size={14} aria-hidden="true" />
            {service.durationMinutes} min
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onEdit(service)}
            className="inline-flex items-center gap-2 border border-black/15 px-3 py-2.5 text-xs transition hover:bg-[#F7F3ED]"
          >
            <Edit3 size={14} aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onToggleActive(service)}
            disabled={isUpdating}
            className={`inline-flex items-center gap-2 border px-3 py-2.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
              service.isActive
                ? "border-red-200 text-red-600 hover:bg-red-50"
                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            {service.isActive ? (
              <EyeOff size={14} aria-hidden="true" />
            ) : (
              <Eye size={14} aria-hidden="true" />
            )}
            {service.isActive ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>
    </article>
  );
}

function ServiceFormDialog({
  service,
  draft,
  setDraft,
  error,
  isSaving,
  onClose,
  onSubmit,
}: {
  service: ManagedService | null;
  draft: ServiceDraft;
  setDraft: (draft: ServiceDraft) => void;
  error: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  function updateField(field: keyof ServiceDraft, value: string) {
    setDraft({ ...draft, [field]: value });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-form-title"
        className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-black/10 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-black/10 p-5 sm:p-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#927342]">
              Service Details
            </p>
            <h2 id="service-form-title" className="mt-2 font-display text-3xl">
              {service ? "Edit Service" : "Add a Service"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close form"
            className="p-2 text-gray-500 transition hover:bg-[#F7F3ED] hover:text-[#171717] disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5 sm:p-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium">
              Service name <span className="text-red-600">*</span>
            </span>
            <input
              required
              minLength={2}
              maxLength={100}
              value={draft.name}
              onChange={(event) => updateField("name", event.target.value)}
              className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
              placeholder="e.g. Signature Haircut"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium">Description</span>
            <textarea
              rows={3}
              maxLength={1000}
              value={draft.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              className="w-full resize-y border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
              placeholder="Describe what this service includes"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Price <span className="text-red-600">*</span>
                {service ? " (new bookings)" : ""}
              </span>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={draft.price}
                onChange={(event) => updateField("price", event.target.value)}
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="0.00"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Duration (minutes) <span className="text-red-600">*</span>
              </span>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.durationMinutes}
                onChange={(event) =>
                  updateField("durationMinutes", event.target.value)
                }
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="30"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium">
              Image URL <span className="text-gray-400">(optional)</span>
            </span>
            <input
              type="url"
              value={draft.imageUrl}
              onChange={(event) => updateField("imageUrl", event.target.value)}
              className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
              placeholder="https://example.com/service.jpg"
            />
            {service?.imageUrl && (
              <span className="mt-1 block text-[10px] text-gray-500">
                Leave blank to keep the current image.
              </span>
            )}
          </label>

          {error && (
            <p
              role="alert"
              className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-black/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="border border-black/15 px-5 py-3 text-xs transition hover:bg-[#F7F3ED] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving && (
                <RefreshCw size={14} className="animate-spin" aria-hidden="true" />
              )}
              {isSaving
                ? "Saving..."
                : service
                  ? "Save changes"
                  : "Create service"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AdminServicesPage() {
  const [filter, setFilter] = useState<ServiceFilter>("ALL");
  const [search, setSearch] = useState("");
  const [editingService, setEditingService] =
    useState<ManagedService | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<ServiceDraft>(emptyDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const {
    data: services = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAdminServices();
  const settingsQuery = useSalonSettings();
  const saveService = useSaveAdminService();
  const setServiceActive = useSetAdminServiceActive();
  const currency = settingsQuery.data?.currency;

  const filteredServices = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return services.filter((service) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && service.isActive) ||
        (filter === "INACTIVE" && !service.isActive);
      const matchesSearch =
        !term ||
        service.name.toLocaleLowerCase().includes(term) ||
        service.description?.toLocaleLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [filter, search, services]);

  function openCreateForm() {
    setEditingService(null);
    setDraft(emptyDraft);
    setFormError(null);
    setNotice(null);
    setIsFormOpen(true);
  }

  function openEditForm(service: ManagedService) {
    setEditingService(service);
    setDraft({
      name: service.name,
      description: service.description || "",
      price: String(service.price),
      durationMinutes: String(service.durationMinutes),
      imageUrl: service.imageUrl || "",
    });
    setFormError(null);
    setNotice(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    if (saveService.isPending) return;
    setIsFormOpen(false);
    setFormError(null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);

    const name = draft.name.trim();
    const price = Number(draft.price);
    const durationMinutes = Number(draft.durationMinutes);

    if (name.length < 2) {
      setFormError("Service name must contain at least 2 characters.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a price greater than zero.");
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
      setFormError("Duration must be a positive whole number of minutes.");
      return;
    }

    const payload: ServicePayload = {
      name,
      description: draft.description.trim(),
      price,
      durationMinutes,
      ...(draft.imageUrl.trim()
        ? { imageUrl: draft.imageUrl.trim() }
        : {}),
    };

    try {
      await saveService.mutateAsync({
        serviceId: editingService?.id,
        payload,
      });
      setNotice(
        editingService
          ? "Service details updated."
          : "Service created successfully."
      );
      setIsFormOpen(false);
    } catch (error) {
      setFormError(getServiceErrorMessage(error));
    }
  }

  function handleToggleActive(service: ManagedService) {
    if (
      service.isActive &&
      !window.confirm(
        `Deactivate "${service.name}"? It will no longer be available for new bookings.`
      )
    ) {
      return;
    }

    setNotice(null);
    setServiceActive.mutate(
      { serviceId: service.id, isActive: !service.isActive },
      {
        onSuccess: () => {
          setNotice(
            service.isActive
              ? "Service deactivated."
              : "Service activated."
          );
        },
      }
    );
  }

  const activeCount = services.filter((service) => service.isActive).length;
  const inactiveCount = services.length - activeCount;

  return (
    <main className="min-w-0">
      <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            Salon Menu
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">
            Services
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Create and maintain the services available for booking.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 bg-[#171717] px-5 py-3.5 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717]"
        >
          <Plus size={16} aria-hidden="true" />
          Add service
        </button>
      </section>

      {notice && (
        <p
          role="status"
          className="mb-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          <Check size={15} aria-hidden="true" />
          {notice}
        </p>
      )}

      {settingsQuery.isError && (
        <p
          role="alert"
          className="mb-5 border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          Salon settings could not be loaded. Prices are hidden until the
          configured currency is available.
        </p>
      )}

      {setServiceActive.isError && (
        <p
          role="alert"
          className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {getServiceErrorMessage(setServiceActive.error)}
        </p>
      )}

      <section
        aria-label="Service totals"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <article className="border border-black/10 bg-white p-4">
          <p className="font-display text-2xl">
            {isLoading ? "—" : services.length.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">All services</p>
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

      <section className="border border-black/10 bg-white">
        <div className="flex flex-col gap-4 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-display text-2xl">Service Catalogue</h2>
            <p className="mt-1 text-[11px] text-gray-500">
              {isLoading
                ? "Loading services..."
                : `${filteredServices.length.toLocaleString("en-US")} shown · ${services.length.toLocaleString("en-US")} total`}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search services</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services"
              className="w-full border border-black/15 bg-white py-3 pl-9 pr-3 text-xs outline-none transition placeholder:text-gray-400 focus:border-[#C6A15B]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-black/10 px-4 py-3 sm:px-5">
          {(
            [
              ["ALL", "All services"],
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
              Unable to load services.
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
        ) : services.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Scissors
              size={38}
              className="mx-auto text-[#C6A15B]"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-2xl">
              No services yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Add your first service to make it available in the salon menu.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 border border-[#C6A15B] px-5 py-3 text-xs transition hover:bg-[#F7F3ED]"
            >
              <Plus size={15} aria-hidden="true" />
              Add your first service
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search
              size={32}
              className="mx-auto text-gray-400"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-xl">
              No matching services
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try a different name or availability filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                currency={currency}
                onEdit={openEditForm}
                onToggleActive={handleToggleActive}
                isUpdating={setServiceActive.isPending}
              />
            ))}
          </div>
        )}
      </section>

      <p className="mt-4 text-[10px] text-gray-500">
        Deactivated services are hidden from new customer bookings. Existing
        appointments keep their original booked price.
      </p>

      {isFormOpen && (
        <ServiceFormDialog
          service={editingService}
          draft={draft}
          setDraft={setDraft}
          error={formError}
          isSaving={saveService.isPending}
          onClose={closeForm}
          onSubmit={(event) => void handleSave(event)}
        />
      )}
    </main>
  );
}

export default AdminServicesPage;

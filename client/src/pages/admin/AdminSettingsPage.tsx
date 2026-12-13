import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  Check,
  Globe2,
  RefreshCw,
  Save,
  Settings2,
} from "lucide-react";
import type { Settings } from "../../components/home/types";
import { useSalonSettings } from "../../hooks/useSalonSettings";
import { useUpdateSalonSettings } from "../../hooks/useUpdateSalonSettings";
import type { UpdateSalonSettingsPayload } from "../../api/salon-setting.api";

type SettingsForm = {
  salonName: string;
  email: string;
  phone: string;
  address: string;
  timezone: string;
  currency: string;
  cancellationPolicy: string;
};

type SettingsApiError = {
  message?: string;
  errors?: {
    fieldErrors?: Record<string, string[]>;
  };
};

function toSettingsForm(settings: Settings): SettingsForm {
  return {
    salonName: settings.salonName ?? "",
    email: settings.email ?? "",
    phone: settings.phone ?? "",
    address: settings.address ?? "",
    timezone: settings.timezone ?? "Asia/Kabul",
    currency: settings.currency ?? "USD",
    cancellationPolicy: settings.cancellationPolicy ?? "",
  };
}

function getSettingsErrorMessage(error: unknown) {
  if (isAxiosError<SettingsApiError>(error)) {
    const data = error.response?.data;
    const validationMessage = data?.errors?.fieldErrors
      ? Object.values(data.errors.fieldErrors).flat().find(Boolean)
      : undefined;

    return (
      validationMessage ||
      data?.message ||
      "Settings could not be saved. Check the values and try again."
    );
  }
  if (error instanceof Error) return error.message;
  return "Settings could not be saved. Please try again.";
}

function AdminSettingsPage() {
  const settingsQuery = useSalonSettings();
  const updateSettings = useUpdateSalonSettings();
  const [form, setForm] = useState<SettingsForm>({
    salonName: "",
    email: "",
    phone: "",
    address: "",
    timezone: "Asia/Kabul",
    currency: "USD",
    cancellationPolicy: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (settingsQuery.data) {
      setForm(toSettingsForm(settingsQuery.data));
    }
  }, [settingsQuery.data]);

  function updateField(field: keyof SettingsForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);

    const salonName = form.salonName.trim();
    const timezone = form.timezone.trim();
    const currency = form.currency.trim().toUpperCase();

    if (salonName.length < 2) {
      setFormError("Salon name must contain at least 2 characters.");
      return;
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      setFormError("Currency must be a 3-letter code, such as USD or AFN.");
      return;
    }
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    } catch {
      setFormError("Enter a valid timezone, such as Asia/Kabul.");
      return;
    }

    const payload: UpdateSalonSettingsPayload = {
      salonName,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      timezone,
      currency,
      cancellationPolicy: form.cancellationPolicy.trim() || null,
    };

    try {
      const saved = await updateSettings.mutateAsync(payload);
      setForm(toSettingsForm(saved));
      setNotice("Salon settings saved successfully.");
    } catch (error) {
      setFormError(getSettingsErrorMessage(error));
    }
  }

  if (settingsQuery.isLoading) {
    return (
      <main className="min-w-0">
        <div className="mb-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            Studio Configuration
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">
            Settings
          </h1>
        </div>
        <div className="space-y-4 border border-black/10 bg-white p-5 sm:p-8">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse bg-[#F1EEE8]"
            />
          ))}
        </div>
      </main>
    );
  }

  if (settingsQuery.isError && !settingsQuery.data) {
    return (
      <main className="min-w-0">
        <section className="mb-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
            Studio Configuration
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">
            Settings
          </h1>
        </section>
        <div className="border border-red-200 bg-white px-6 py-12 text-center">
          <p role="alert" className="text-sm text-red-700">
            Unable to load salon settings.
          </p>
          <button
            type="button"
            onClick={() => void settingsQuery.refetch()}
            disabled={settingsQuery.isFetching}
            className="mt-4 inline-flex items-center gap-2 border border-[#C6A15B] px-4 py-2.5 text-xs transition hover:bg-[#F7F3ED] disabled:opacity-50"
          >
            <RefreshCw size={14} aria-hidden="true" />
            {settingsQuery.isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-w-0">
      <section className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
          Studio Configuration
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">
          Settings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
          Contact details, regional formats and the salon cancellation policy
          are managed here.
        </p>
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
          The latest settings could not be refreshed. You can still edit the
          values currently loaded.
        </p>
      )}

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="border border-black/10 bg-white"
      >
        <section className="p-5 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <Settings2
              size={19}
              className="mt-0.5 text-[#B18A49]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-2xl">Salon Information</h2>
              <p className="mt-1 text-xs text-gray-500">
                Contact details displayed to your customers.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium">
                Salon name <span className="text-red-600">*</span>
              </span>
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.salonName}
                onChange={(event) =>
                  updateField("salonName", event.target.value)
                }
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Contact email
              </span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="hello@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Phone number
              </span>
              <input
                type="tel"
                maxLength={30}
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="Salon phone"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium">Address</span>
              <textarea
                rows={2}
                maxLength={300}
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                className="w-full resize-y border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="Salon address"
              />
            </label>
          </div>
        </section>

        <section className="border-t border-black/10 p-5 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <Globe2
              size={19}
              className="mt-0.5 text-[#B18A49]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-2xl">Regional Settings</h2>
              <p className="mt-1 text-xs text-gray-500">
                Timezone determines appointment dates and dashboard reporting.
                Currency is used to display service and booking prices.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Timezone <span className="text-red-600">*</span>
              </span>
              <input
                required
                maxLength={100}
                list="salon-timezones"
                value={form.timezone}
                onChange={(event) =>
                  updateField("timezone", event.target.value)
                }
                className="w-full border border-black/15 px-3 py-3 text-sm outline-none focus:border-[#C6A15B]"
                placeholder="Asia/Kabul"
              />
              <datalist id="salon-timezones">
                <option value="Asia/Kabul" />
                <option value="Asia/Dubai" />
                <option value="Asia/Karachi" />
                <option value="Europe/London" />
                <option value="America/New_York" />
              </datalist>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium">
                Currency code <span className="text-red-600">*</span>
              </span>
              <input
                required
                minLength={3}
                maxLength={3}
                pattern="[A-Za-z]{3}"
                value={form.currency}
                onChange={(event) =>
                  updateField("currency", event.target.value.toUpperCase())
                }
                className="w-full border border-black/15 px-3 py-3 text-sm uppercase outline-none focus:border-[#C6A15B]"
                placeholder="USD"
              />
              <span className="mt-1 block text-[10px] text-gray-500">
                Enter a 3-letter currency code, for example USD or AFN.
              </span>
            </label>
          </div>
        </section>

        <section className="border-t border-black/10 p-5 sm:p-8">
          <label className="block">
            <span className="font-display text-2xl">
              Cancellation Policy
            </span>
            <span className="mb-2 mt-1 block text-xs text-gray-500">
              Record the salon's cancellation and rescheduling terms, up to
              2,000 characters.
            </span>
            <textarea
              rows={5}
              maxLength={2000}
              value={form.cancellationPolicy}
              onChange={(event) =>
                updateField("cancellationPolicy", event.target.value)
              }
              className="w-full resize-y border border-black/15 px-3 py-3 text-sm leading-6 outline-none focus:border-[#C6A15B]"
              placeholder="Explain your cancellation and rescheduling terms"
            />
            <span className="mt-1 block text-right text-[10px] text-gray-400">
              {form.cancellationPolicy.length}/2000
            </span>
          </label>
        </section>

        <div className="border-t border-black/10 bg-[#FAF8F4] p-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-5 text-gray-500">
              Changes are reflected across the site after saving.
            </p>
            <button
              type="submit"
              disabled={updateSettings.isPending}
              className="inline-flex items-center justify-center gap-2 bg-[#171717] px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-[#C6A15B] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updateSettings.isPending ? (
                <RefreshCw
                  size={15}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Save size={15} aria-hidden="true" />
              )}
              {updateSettings.isPending ? "Saving..." : "Save settings"}
            </button>
          </div>
          {formError && (
            <p
              role="alert"
              className="mt-4 border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
            >
              {formError}
            </p>
          )}
        </div>
      </form>
    </main>
  );
}

export default AdminSettingsPage;

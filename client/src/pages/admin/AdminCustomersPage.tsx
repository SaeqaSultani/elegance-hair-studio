import { useMemo, useState } from "react";
import { isAxiosError } from "axios";
import {
  Mail,
  Phone,
  RefreshCw,
  Search,
  UserRound,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import type { AdminCustomer } from "../../types/customer";
import { useAdminCustomers } from "../../hooks/useAdminCustomers";
import { useSetAdminCustomerActive } from "../../hooks/useSetAdminCustomerActive";

type CustomerFilter = "ALL" | "ACTIVE" | "INACTIVE";

function getCustomerErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      "The customer could not be updated. Please try again."
    );
  }
  if (error instanceof Error) return error.message;
  return "The customer could not be updated. Please try again.";
}

function CustomerStatus({ isActive }: { isActive: boolean }) {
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

function JoinedDate({ createdAt }: { createdAt: string }) {
  const date = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(createdAt));

  return <span className="whitespace-nowrap">{date}</span>;
}

function AdminCustomersPage() {
  const [filter, setFilter] = useState<CustomerFilter>("ALL");
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const {
    data: customers = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAdminCustomers();
  const setCustomerActive = useSetAdminCustomerActive();

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return customers.filter((customer) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && customer.isActive) ||
        (filter === "INACTIVE" && !customer.isActive);
      const matchesSearch =
        !term ||
        customer.fullName.toLocaleLowerCase().includes(term) ||
        customer.email.toLocaleLowerCase().includes(term) ||
        customer.phone?.toLocaleLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [customers, filter, search]);

  function handleToggleActive(customer: AdminCustomer) {
    if (
      customer.isActive &&
      !window.confirm(
        `Deactivate ${customer.fullName}'s account? They will no longer be able to make new bookings.`
      )
    ) {
      return;
    }

    setActionError(null);
    setNotice(null);
    setCustomerActive.mutate(
      { customerId: customer.id, isActive: !customer.isActive },
      {
        onSuccess: () => {
          setNotice(
            customer.isActive
              ? "Customer account deactivated."
              : "Customer account reactivated."
          );
        },
        onError: (error) => {
          setActionError(getCustomerErrorMessage(error));
        },
      }
    );
  }

  const activeCount = customers.filter(
    (customer) => customer.isActive
  ).length;
  const inactiveCount = customers.length - activeCount;

  return (
    <main className="min-w-0">
      <section className="mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#927342]">
          Client Directory
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">
          Customers
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          Review customer accounts and manage booking access.
        </p>
      </section>

      {notice && (
        <p
          role="status"
          className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
        >
          {notice}
        </p>
      )}
      {actionError && (
        <p
          role="alert"
          className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          {actionError}
        </p>
      )}

      <section
        aria-label="Customer totals"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <article className="border border-black/10 bg-white p-4">
          <p className="font-display text-2xl">
            {isLoading ? "—" : customers.length.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[10px] text-gray-500">All customers</p>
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
            <h2 className="font-display text-2xl">Customer Directory</h2>
            <p className="mt-1 text-[11px] text-gray-500">
              {isLoading
                ? "Loading customers..."
                : `${filteredCustomers.length.toLocaleString("en-US")} shown · ${customers.length.toLocaleString("en-US")} total`}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search customers</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone"
              className="w-full border border-black/15 bg-white py-3 pl-9 pr-3 text-xs outline-none transition placeholder:text-gray-400 focus:border-[#C6A15B]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-black/10 px-4 py-3 sm:px-5">
          {(
            [
              ["ALL", "All customers"],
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
              Unable to load customers.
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
          <div className="space-y-3 p-5" aria-label="Loading customers">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse bg-[#F1EEE8]"
              />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <UserRound
              size={38}
              className="mx-auto text-[#C6A15B]"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-2xl">
              No customers yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Customer accounts will appear here after registration.
            </p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search
              size={32}
              className="mx-auto text-gray-400"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-xl">
              No matching customers
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try a different name, email, phone or account status.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-black/10 bg-[#FAF8F4] text-[10px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-5 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Account access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-[#FAF8F4]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#171717]">
                        {customer.fullName}
                      </p>
                      <a
                        href={`mailto:${customer.email}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-gray-500 transition hover:text-[#85672F]"
                      >
                        <Mail size={12} aria-hidden="true" />
                        {customer.email}
                      </a>
                    </td>
                    <td className="px-5 py-4">
                      {customer.phone ? (
                        <a
                          href={`tel:${customer.phone}`}
                          className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#85672F]"
                        >
                          <Phone size={13} aria-hidden="true" />
                          {customer.phone}
                        </a>
                      ) : (
                        <span className="text-gray-400">Not provided</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      <JoinedDate createdAt={customer.createdAt} />
                    </td>
                    <td className="px-5 py-4">
                      <CustomerStatus isActive={customer.isActive} />
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(customer)}
                        disabled={setCustomerActive.isPending}
                        className={`inline-flex items-center gap-2 border px-3 py-2.5 text-[10px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          customer.isActive
                            ? "border-red-200 text-red-600 hover:bg-red-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {customer.isActive ? (
                          <UserRoundX size={14} aria-hidden="true" />
                        ) : (
                          <UserRoundCheck size={14} aria-hidden="true" />
                        )}
                        {customer.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminCustomersPage;

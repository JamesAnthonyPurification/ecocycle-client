"use client";
import { LuSearch } from "react-icons/lu";
import { PAYMENT_STATUSES, REQUEST_STATUSES, statusLabel } from "@/lib/utils";

export type Filters = { search: string; status: string; paymentStatus?: string; sort: string };

export default function RequestFilters({
  value,
  onChange,
  placeholder = "Search by request number…",
  showPayment = false,
  statuses = REQUEST_STATUSES as readonly string[],
}: {
  value: Filters;
  onChange: (f: Filters) => void;
  placeholder?: string;
  showPayment?: boolean;
  statuses?: readonly string[];
}) {
  return (
    <div className="card-eco mb-4 flex flex-col gap-3 p-4 md:flex-row md:items-center">
      <label className="input w-full md:max-w-sm">
        <LuSearch className="opacity-50" />
        <input type="search" placeholder={placeholder} value={value.search} onChange={(e) => onChange({ ...value, search: e.target.value })} />
      </label>
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3 md:flex md:justify-end">
        <select className="select w-full md:w-48" value={value.status} onChange={(e) => onChange({ ...value, status: e.target.value })} aria-label="Filter by status">
          <option value="ALL">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
        {showPayment && (
          <select className="select w-full md:w-44" value={value.paymentStatus} onChange={(e) => onChange({ ...value, paymentStatus: e.target.value })} aria-label="Filter by payment status">
            <option value="ALL">All payments</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        )}
        <select className="select w-full md:w-48" value={value.sort} onChange={(e) => onChange({ ...value, sort: e.target.value })} aria-label="Sort">
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="pickup.preferredDate:asc">Pickup date (soonest)</option>
          <option value="pickup.preferredDate:desc">Pickup date (latest)</option>
          <option value="estimatedFee:desc">Fee (high → low)</option>
          <option value="estimatedFee:asc">Fee (low → high)</option>
        </select>
      </div>
    </div>
  );
}

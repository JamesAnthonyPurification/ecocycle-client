"use client";
import { useState } from "react";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { CollectionRequest, Paginated } from "@/lib/types";
import { fmtDate, kg } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeletons";
import RequestFilters, { type Filters } from "@/components/dashboard/RequestFilters";

const OPERATOR_STATUSES = ["APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED", "REJECTED"];

export default function OperatorRequestsPage() {
  const [filters, setFilters] = useState<Filters>({ search: "", status: "ALL", sort: "pickup.preferredDate:asc" });
  const [page, setPage] = useState(1);
  const search = useDebounced(filters.search);
  const { data, loading, error } = useApi<Paginated<CollectionRequest>>(
    `/api/requests/operator/assigned${qs({ page, limit: 10, search, status: filters.status, sort: filters.sort })}`
  );

  return (
    <>
      <PageHeader title="My assigned requests" subtitle="Only requests assigned to you by the admin are shown." />
      <RequestFilters value={filters} onChange={(f) => { setFilters(f); setPage(1); }} placeholder="Request no., customer, address or area…" statuses={OPERATOR_STATUSES} />
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No assigned requests" message="When the admin assigns you a pickup it will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request no.</th>
                  <th>Customer</th>
                  <th>Pickup address</th>
                  <th>Preferred date</th>
                  <th>Categories</th>
                  <th>Est. weight</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    <td className="font-semibold">{r.requestNumber}</td>
                    <td>{r.customer.name}</td>
                    <td className="max-w-[14rem]">
                      <p className="truncate">{r.pickup.address}</p>
                      <p className="text-xs text-base-content/60">{r.pickup.areaName}, {r.pickup.city}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      {fmtDate(r.pickup.preferredDate)}
                      <p className="text-xs text-base-content/60">{r.pickup.timeSlot}</p>
                    </td>
                    <td className="max-w-[12rem] truncate">{r.items.map((i) => i.name).join(", ")}</td>
                    <td>{kg(r.items.reduce((s, i) => s + i.estimatedWeight, 0))}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <Link href={`/operator/requests/${r._id}`} className="btn btn-primary btn-sm">
                        Manage <LuArrowRight />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pagination page={page} totalPages={data.meta.totalPages} total={data.meta.total} onChange={setPage} />}
    </>
  );
}

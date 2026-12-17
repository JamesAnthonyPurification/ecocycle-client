"use client";
import { useState } from "react";
import Link from "next/link";
import { LuEye, LuPlus } from "react-icons/lu";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { CollectionRequest, Paginated } from "@/lib/types";
import { fmtDate, kg, money } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeletons";
import RequestFilters, { type Filters } from "@/components/dashboard/RequestFilters";

export default function MyRequestsPage() {
  const [filters, setFilters] = useState<Filters>({ search: "", status: "ALL", sort: "createdAt:desc" });
  const [page, setPage] = useState(1);
  const search = useDebounced(filters.search);
  const { data, loading, error } = useApi<Paginated<CollectionRequest>>(
    `/api/requests/my${qs({ page, limit: 10, search, status: filters.status, sort: filters.sort })}`
  );

  return (
    <>
      <PageHeader
        title="My collection requests"
        subtitle="Track every pickup you've requested."
        action={
          <Link href="/dashboard/request-pickup" className="btn btn-primary">
            <LuPlus /> New request
          </Link>
        }
      />
      <RequestFilters value={filters} onChange={(f) => { setFilters(f); setPage(1); }} />
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No requests found" message="Try changing your filters, or create a new pickup request." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request no.</th>
                  <th>Categories</th>
                  <th>Est. weight</th>
                  <th>Pickup date</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    <td className="font-semibold">{r.requestNumber}</td>
                    <td className="max-w-[14rem] truncate">{r.items.map((i) => i.name).join(", ")}</td>
                    <td>{kg(r.items.reduce((s, i) => s + i.estimatedWeight, 0))}</td>
                    <td className="whitespace-nowrap">{fmtDate(r.schedule?.date || r.pickup.preferredDate)}</td>
                    <td>{money(r.finalFee ?? r.estimatedFee)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td><StatusBadge status={r.paymentStatus} /></td>
                    <td>
                      <Link href={`/dashboard/requests/${r._id}`} className="btn btn-ghost btn-sm">
                        <LuEye /> View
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

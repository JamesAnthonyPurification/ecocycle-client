"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuArrowRight } from "react-icons/lu";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { CollectionRequest, Paginated } from "@/lib/types";
import { fmtDate, money } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeletons";
import RequestFilters, { type Filters } from "@/components/dashboard/RequestFilters";

export default function AdminRequestsTable() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({ search: "", status: params.get("status") || "ALL", paymentStatus: "ALL", sort: "createdAt:desc" });
  const [page, setPage] = useState(1);
  const search = useDebounced(filters.search);
  const { data, loading, error } = useApi<Paginated<CollectionRequest>>(
    `/api/requests/admin/all${qs({ page, limit: 10, search, status: filters.status, paymentStatus: filters.paymentStatus, sort: filters.sort })}`
  );

  return (
    <>
      <PageHeader title="Collection requests" subtitle="Review, approve, assign operators and monitor every request." />
      <RequestFilters value={filters} onChange={(f) => { setFilters(f); setPage(1); }} placeholder="Request number or customer name…" showPayment />
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No requests match your filters" />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request no.</th>
                  <th>Customer</th>
                  <th>Area</th>
                  <th>Preferred date</th>
                  <th>Operator</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    <td>
                      <p className="font-semibold">{r.requestNumber}</p>
                      <p className="text-xs text-base-content/50">{fmtDate(r.createdAt)}</p>
                    </td>
                    <td>
                      <p>{r.customer.name}</p>
                      <p className="text-xs text-base-content/50">{r.customer.phone}</p>
                    </td>
                    <td>{r.pickup.areaName}</td>
                    <td className="whitespace-nowrap">{fmtDate(r.pickup.preferredDate)}</td>
                    <td>{r.operator?.name || <span className="text-base-content/40">Unassigned</span>}</td>
                    <td>{money(r.finalFee ?? r.estimatedFee)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td><StatusBadge status={r.paymentStatus} /></td>
                    <td>
                      <Link href={`/admin/requests/${r._id}`} className={`btn btn-sm ${r.status === "REQUESTED" ? "btn-primary" : "btn-ghost"}`}>
                        {r.status === "REQUESTED" ? "Review" : "View"} <LuArrowRight />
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

"use client";
import { useState } from "react";
import Link from "next/link";
import { LuEye, LuSearch } from "react-icons/lu";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { Paginated, Payment, CollectionRequest } from "@/lib/types";
import { fmtDate, money } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import { TableSkeleton } from "@/components/ui/Skeletons";

type Detail = Payment & { request?: Pick<CollectionRequest, "_id" | "requestNumber" | "items" | "status" | "paymentStatus" | "finalFee"> };

/** Payment history table, used by Customer (/my) and Admin (/admin/all). */
export default function PaymentsTable({ endpoint, admin = false }: { endpoint: string; admin?: boolean }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("createdAt:desc");
  const [searchRaw, setSearch] = useState("");
  const search = useDebounced(searchRaw);
  const { data, loading, error } = useApi<Paginated<Payment>>(`${endpoint}${qs({ page, limit: 10, status, sort, search })}`);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useApi<{ data: Detail }>(detailId ? `/api/payments/${detailId}` : null);

  return (
    <>
      <div className="card-eco mb-4 flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <label className="input w-full md:max-w-sm">
          <LuSearch className="opacity-50" />
          <input type="search" placeholder={admin ? "Request no., transaction ID or customer…" : "Request no. or transaction ID…"} value={searchRaw} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row md:justify-end">
          <select className="select w-full md:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by payment status">
            <option value="ALL">All statuses</option>
            {["PAID", "PENDING", "FAILED", "CANCELLED"].map((s) => (
              <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
            ))}
          </select>
          <select className="select w-full md:w-44" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="createdAt:desc">Newest first</option>
            <option value="createdAt:asc">Oldest first</option>
            <option value="amount:desc">Amount (high → low)</option>
            <option value="amount:asc">Amount (low → high)</option>
          </select>
        </div>
      </div>
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No payments yet" message="Payments appear here once a collected request is paid." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request no.</th>
                  {admin && <th>Customer</th>}
                  <th>Transaction ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.map((p) => (
                  <tr key={p._id} className="hover:bg-base-200/60">
                    <td className="font-semibold">{p.requestNumber}</td>
                    {admin && <td>{p.customerName}</td>}
                    <td className="max-w-[10rem] truncate font-mono text-xs">{p.transactionId || "—"}</td>
                    <td>{money(p.amount)}</td>
                    <td className="capitalize">{p.method}</td>
                    <td className="whitespace-nowrap">{fmtDate(p.paidAt || p.createdAt, true)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(p._id)}>
                        <LuEye /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pagination page={page} totalPages={data.meta.totalPages} total={data.meta.total} onChange={setPage} />}

      <Modal open={Boolean(detailId)} onClose={() => setDetailId(null)} title="Transaction details">
        {detail.loading || !detail.data ? (
          <div className="space-y-3">
            <div className="skeleton h-5 w-full" />
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-5 w-3/4" />
          </div>
        ) : (
          (() => {
            const d = detail.data.data;
            const rows: [string, React.ReactNode][] = [
              ["Request number", d.requestNumber],
              ["Transaction ID", <span key="t" className="break-all font-mono text-xs">{d.transactionId || "—"}</span>],
              ["Checkout session", <span key="s" className="break-all font-mono text-xs">{d.sessionId}</span>],
              ["Amount", `${money(d.amount)} (${d.currency.toUpperCase()})`],
              ["Payment method", <span key="m" className="capitalize">{d.method}</span>],
              ["Gateway", "Stripe"],
              ["Status", <StatusBadge key="st" status={d.status} />],
              ["Created", fmtDate(d.createdAt, true)],
              ["Paid at", fmtDate(d.paidAt, true)],
            ];
            if (d.failureReason) rows.push(["Note", d.failureReason]);
            return (
              <>
                <div className="divide-y divide-base-200 text-sm">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2">
                      <span className="text-base-content/60">{k}</span>
                      <span className="text-right font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                {d.request && (
                  <div className="mt-4 rounded-xl bg-base-200 p-3 text-sm">
                    <p className="font-semibold">Collected items</p>
                    <ul className="mt-1 space-y-1">
                      {d.request.items.map((i) => (
                        <li key={i._id} className="flex justify-between">
                          <span>{i.name} · {i.actualWeight} kg × {money(i.pricePerKg)}</span>
                          <span>{money((i.actualWeight || 0) * i.pricePerKg)}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={`${admin ? "/admin" : "/dashboard"}/requests/${d.request._id}`} className="link mt-2 inline-block text-primary">
                      View request
                    </Link>
                  </div>
                )}
              </>
            );
          })()
        )}
      </Modal>
    </>
  );
}

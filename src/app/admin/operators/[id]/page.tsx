"use client";
import { use } from "react";
import Link from "next/link";
import { LuArrowLeft, LuMail, LuPhone, LuClipboardList, LuCircleCheck, LuWeight, LuActivity } from "react-icons/lu";
import { useApi } from "@/lib/useApi";
import type { AppUser, CollectionRequest } from "@/lib/types";
import { fmtDate, kg, money, statusLabel } from "@/lib/utils";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeletons";
import { Avatar } from "@/components/layout/UserMenu";
import { ChartCard, SimpleBarChart, SERIES } from "@/components/charts/Charts";

type Detail = {
  operator: AppUser;
  stats: { assigned: number; active: number; completed: number; collectedKg: number };
  statusDistribution: { status: string; count: number }[];
  requests: CollectionRequest[];
};

export default function OperatorDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error } = useApi<{ data: Detail }>(`/api/operators/${id}`);
  if (loading) return <PageSkeleton />;
  if (error || !data) return <div className="alert alert-error">{error || "Operator not found"}</div>;
  const { operator: o, stats, statusDistribution, requests } = data.data;

  return (
    <>
      <Link href="/admin/operators" className="btn btn-ghost btn-sm mb-4"><LuArrowLeft /> Operators</Link>
      <div className="card-eco mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <Avatar user={{ name: o.name, email: o.email, image: o.image }} size="w-16" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{o.name}</h1>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-base-content/70">
            <span className="flex items-center gap-1.5"><LuMail /> {o.email}</span>
            <span className="flex items-center gap-1.5"><LuPhone /> {o.phone || "—"}</span>
            <span>Joined {fmtDate(o.createdAt)}</span>
          </div>
        </div>
        <StatusBadge status={o.isActive ? "ACTIVE" : "INACTIVE"} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned requests" value={stats.assigned} icon={LuClipboardList} />
        <StatCard label="Active jobs" value={stats.active} icon={LuActivity} tone="info" />
        <StatCard label="Completed" value={stats.completed} icon={LuCircleCheck} tone="success" />
        <StatCard label="Collected waste" value={kg(stats.collectedKg)} icon={LuWeight} tone="secondary" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ChartCard title="Collection statistics" subtitle="Assigned requests by status" empty={statusDistribution.length === 0}>
          <SimpleBarChart data={statusDistribution.map((s) => ({ name: statusLabel(s.status), count: s.count }))} xKey="name" layout="vertical" series={[{ key: "count", name: "Requests", color: SERIES[2] }]} />
        </ChartCard>
        <div className="card-eco overflow-hidden lg:col-span-2">
          <div className="p-5"><h3 className="font-semibold">Assigned collection requests</h3></div>
          {requests.length === 0 ? (
            <EmptyState title="No assignments yet" />
          ) : (
            <div className="max-h-[22rem] overflow-auto">
              <table className="table table-sm">
                <thead>
                  <tr><th>Request</th><th>Customer</th><th>Area</th><th>Fee</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r._id} className="hover:bg-base-200/60">
                      <td><Link href={`/admin/requests/${r._id}`} className="font-semibold text-primary">{r.requestNumber}</Link></td>
                      <td>{r.customer.name}</td>
                      <td>{r.pickup.areaName}</td>
                      <td>{money(r.finalFee ?? r.estimatedFee)}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

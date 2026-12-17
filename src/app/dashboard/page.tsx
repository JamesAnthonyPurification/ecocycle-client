"use client";
import Link from "next/link";
import { LuClipboardList, LuHourglass, LuCalendarCheck, LuCircleCheck, LuWeight, LuWallet, LuPlus, LuArrowRight } from "react-icons/lu";
import { useApi } from "@/lib/useApi";
import type { CollectionRequest } from "@/lib/types";
import { fmtDate, kg, money, statusLabel } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeletons";
import { ChartCard, DonutChart, STATUS_COLORS } from "@/components/charts/Charts";

type Stats = {
  totalRequests: number;
  pending: number;
  scheduled: number;
  completed: number;
  totalCollectedKg: number;
  totalRecycledKg: number;
  totalPaid: number;
  statusDistribution: { status: string; count: number }[];
  recent: CollectionRequest[];
};

export default function CustomerOverview() {
  const { data, loading, error } = useApi<{ data: Stats }>("/api/requests/my/stats");
  if (loading) return <PageSkeleton />;
  if (error || !data) return <div className="alert alert-error">{error || "Failed to load dashboard"}</div>;
  const s = data.data;
  const donut = s.statusDistribution.map((d) => ({ name: statusLabel(d.status), value: d.count }));
  const donutColors = Object.fromEntries(s.statusDistribution.map((d) => [statusLabel(d.status), STATUS_COLORS[d.status]]));

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your waste collection activity at a glance."
        action={
          <Link href="/dashboard/request-pickup" className="btn btn-primary">
            <LuPlus /> Request pickup
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total requests" value={s.totalRequests} icon={LuClipboardList} />
        <StatCard label="Pending requests" value={s.pending} icon={LuHourglass} tone="warning" hint="Awaiting admin review" />
        <StatCard label="Scheduled pickups" value={s.scheduled} icon={LuCalendarCheck} tone="info" hint="Approved or scheduled" />
        <StatCard label="Completed collections" value={s.completed} icon={LuCircleCheck} tone="success" />
        <StatCard label="Total waste collected" value={kg(s.totalCollectedKg)} icon={LuWeight} tone="secondary" hint={`${kg(s.totalRecycledKg)} recycled`} />
        <StatCard label="Total amount paid" value={money(s.totalPaid)} icon={LuWallet} tone="accent" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card-eco overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between p-5">
            <h3 className="font-semibold">Recent collection requests</h3>
            <Link href="/dashboard/requests" className="btn btn-ghost btn-sm text-primary">
              View all <LuArrowRight />
            </Link>
          </div>
          {s.recent.length === 0 ? (
            <EmptyState
              title="No requests yet"
              message="Request your first waste pickup and track it here."
              action={<Link href="/dashboard/request-pickup" className="btn btn-primary btn-sm">Request pickup</Link>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Categories</th>
                    <th>Date</th>
                    <th>Fee</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {s.recent.map((r) => (
                    <tr key={r._id} className="hover:bg-base-200/60">
                      <td>
                        <Link href={`/dashboard/requests/${r._id}`} className="font-semibold text-primary">
                          {r.requestNumber}
                        </Link>
                      </td>
                      <td className="max-w-[12rem] truncate">{r.items.map((i) => i.name).join(", ")}</td>
                      <td className="whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                      <td>{money(r.finalFee ?? r.estimatedFee)}</td>
                      <td>
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <ChartCard title="Request status overview" subtitle="All your requests by current status" empty={donut.length === 0}>
          <DonutChart data={donut} colors={donutColors} />
        </ChartCard>
      </div>
    </>
  );
}

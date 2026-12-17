"use client";
import Link from "next/link";
import { LuClipboardList, LuBellRing, LuCalendarCheck, LuPackageCheck, LuCircleCheck, LuArrowRight, LuWeight } from "react-icons/lu";
import { useApi } from "@/lib/useApi";
import type { CollectionRequest } from "@/lib/types";
import { fmtDate, kg, statusLabel } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeletons";
import { ChartCard, DonutChart, SimpleAreaChart, SimpleBarChart, STATUS_COLORS, foldOther, monthLabel } from "@/components/charts/Charts";

type Stats = {
  totalAssigned: number;
  newAssigned: number;
  scheduled: number;
  collected: number;
  awaitingRecycling: number;
  completed: number;
  totalCollectedKg: number;
  recyclableKg: number;
  nonRecyclableKg: number;
  statusDistribution: { status: string; count: number }[];
  categoryDistribution: { name: string; weight: number }[];
  monthly: { month: string; pickups: number; weight: number }[];
  upcoming: CollectionRequest[];
};

export default function OperatorDashboard() {
  const { data, loading, error } = useApi<{ data: Stats }>("/api/requests/operator/stats");
  if (loading) return <PageSkeleton />;
  if (error || !data) return <div className="alert alert-error">{error || "Failed to load"}</div>;
  const s = data.data;
  const statusBars = s.statusDistribution.map((d) => ({ name: statusLabel(d.status), count: d.count, status: d.status, fill: STATUS_COLORS[d.status] }));
  const cats = foldOther(s.categoryDistribution.map((c) => ({ name: c.name, value: c.weight })), "value");
  const monthly = s.monthly.map((m) => ({ ...m, label: monthLabel(m.month) }));

  return (
    <>
      <PageHeader title="Operator dashboard" subtitle="Your assigned pickups and collection performance." action={<Link href="/operator/requests" className="btn btn-primary">Assigned requests <LuArrowRight /></Link>} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total assigned" value={s.totalAssigned} icon={LuClipboardList} />
        <StatCard label="New assigned" value={s.newAssigned} icon={LuBellRing} tone="warning" hint="Need scheduling" />
        <StatCard label="Scheduled pickups" value={s.scheduled} icon={LuCalendarCheck} tone="info" />
        <StatCard label="Collected" value={s.collected} icon={LuPackageCheck} tone="secondary" hint={`${s.awaitingRecycling} awaiting recycling`} />
        <StatCard label="Completed" value={s.completed} icon={LuCircleCheck} tone="success" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card-eco flex flex-col justify-center p-6">
          <div className="flex items-center gap-3 text-base-content/60">
            <LuWeight /> Total collected waste
          </div>
          <p className="mt-2 font-display text-5xl font-extrabold">{kg(s.totalCollectedKg)}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-success/10 p-3">
              <p className="text-base-content/60">Recyclable</p>
              <p className="font-semibold">{kg(s.recyclableKg)}</p>
            </div>
            <div className="rounded-xl bg-base-200 p-3">
              <p className="text-base-content/60">Non-recyclable</p>
              <p className="font-semibold">{kg(s.nonRecyclableKg)}</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <ChartCard title="Collected waste weight" subtitle="kg collected per month (last 6 months)" empty={monthly.length === 0}>
            <SimpleAreaChart data={monthly} xKey="label" series={[{ key: "weight", name: "Collected (kg)" }]} formatter={(v) => `${v} kg`} />
          </ChartCard>
        </div>
        <ChartCard title="Collection statistics" subtitle="Assigned requests by status" empty={statusBars.length === 0}>
          <SimpleBarChart data={statusBars} xKey="name" layout="vertical" series={[{ key: "count", name: "Requests", color: STATUS_COLORS.SCHEDULED }]} />
        </ChartCard>
        <ChartCard title="Waste category distribution" subtitle="Actual kg collected by category" empty={cats.length === 0}>
          <DonutChart data={cats} formatter={(v) => `${v} kg`} />
        </ChartCard>
        <ChartCard title="Monthly pickups" subtitle="Collections recorded per month" empty={monthly.length === 0}>
          <SimpleBarChart data={monthly} xKey="label" series={[{ key: "pickups", name: "Pickups" }]} />
        </ChartCard>
      </div>

      <div className="card-eco mt-6 overflow-hidden">
        <div className="p-5">
          <h3 className="font-semibold">Upcoming pickups</h3>
        </div>
        {s.upcoming.length === 0 ? (
          <EmptyState title="No upcoming pickups" message="New assignments from the admin will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Customer</th>
                  <th>Area</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {s.upcoming.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    <td>
                      <Link href={`/operator/requests/${r._id}`} className="font-semibold text-primary">{r.requestNumber}</Link>
                    </td>
                    <td>{r.customer.name}</td>
                    <td>{r.pickup.areaName}</td>
                    <td className="whitespace-nowrap">{fmtDate(r.schedule?.date || r.pickup.preferredDate)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

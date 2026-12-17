"use client";
import Link from "next/link";
import {
  LuUsers,
  LuTruck,
  LuClipboardList,
  LuHourglass,
  LuCalendarCheck,
  LuCircleCheck,
  LuWeight,
  LuRecycle,
  LuWallet,
  LuArrowRight,
} from "react-icons/lu";
import { useApi } from "@/lib/useApi";
import type { CollectionRequest } from "@/lib/types";
import { fmtDate, kg, money, statusLabel } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { PageSkeleton } from "@/components/ui/Skeletons";
import { ChartCard, DonutChart, SimpleAreaChart, SimpleBarChart, STATUS_COLORS, SERIES, foldOther, monthLabel } from "@/components/charts/Charts";

type Stats = {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycled: number;
    totalNonRecycled: number;
    totalRevenue: number;
    successfulPayments: number;
  };
  monthly: { month: string; requests: number; completed: number; revenue: number; collected: number; recycled: number }[];
  statusDistribution: { status: string; count: number }[];
  categoryDistribution: { name: string; weight: number; recyclable: number; revenue: number }[];
  recycling: { name: string; value: number }[];
  areas: { name: string; city: string; requests: number; completed: number; collected: number }[];
  centers: { name: string; recycled: number; received: number; batches: number; rate: number }[];
  recent: CollectionRequest[];
};

export default function AdminDashboard() {
  const { data, loading, error } = useApi<{ data: Stats }>("/api/stats/admin");
  if (loading) return <PageSkeleton />;
  if (error || !data) return <div className="alert alert-error">{error || "Failed to load analytics"}</div>;
  const d = data.data;
  const s = d.summary;
  const monthly = d.monthly.map((m) => ({ ...m, label: monthLabel(m.month) }));
  const statusBars = d.statusDistribution.map((x) => ({ name: statusLabel(x.status), count: x.count, status: x.status, fill: STATUS_COLORS[x.status] }));
  const statusDonut = d.statusDistribution.map((x) => ({ name: statusLabel(x.status), value: x.count }));
  const statusColors = Object.fromEntries(d.statusDistribution.map((x) => [statusLabel(x.status), STATUS_COLORS[x.status]]));
  const cats = foldOther(d.categoryDistribution.map((c) => ({ name: c.name, value: c.weight })), "value");
  const recyclingColors = { Recyclable: SERIES[5], "Non-recyclable": "#9ca3af" };
  const hasRecycling = d.recycling.some((r) => r.value > 0);

  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Platform-wide performance, generated live from database records." action={<Link href="/admin/requests?status=REQUESTED" className="btn btn-primary">Review pending <LuArrowRight /></Link>} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <StatCard label="Total customers" value={s.totalCustomers} icon={LuUsers} />
        <StatCard label="Total operators" value={s.totalOperators} icon={LuTruck} tone="secondary" />
        <StatCard label="Collection requests" value={s.totalRequests} icon={LuClipboardList} tone="neutral" />
        <StatCard label="Pending requests" value={s.pendingRequests} icon={LuHourglass} tone="warning" />
        <StatCard label="Scheduled pickups" value={s.scheduledPickups} icon={LuCalendarCheck} tone="info" />
        <StatCard label="Completed requests" value={s.completedRequests} icon={LuCircleCheck} tone="success" />
        <StatCard label="Total waste collected" value={kg(s.totalWasteCollected)} icon={LuWeight} tone="secondary" />
        <StatCard label="Total recycled" value={kg(s.totalRecycled)} icon={LuRecycle} tone="success" hint={s.totalWasteCollected ? `${Math.round((s.totalRecycled / s.totalWasteCollected) * 100)}% of collected` : undefined} />
        <StatCard label="Total revenue" value={money(s.totalRevenue)} icon={LuWallet} tone="accent" hint={`${s.successfulPayments} verified payments`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly collection requests" subtitle="Requests created per month (last 12 months)">
          <SimpleBarChart data={monthly} xKey="label" series={[{ key: "requests", name: "Requests" }, { key: "completed", name: "Completed", color: SERIES[5] }]} />
        </ChartCard>
        <ChartCard title="Monthly revenue" subtitle="Verified payments per month (৳)">
          <SimpleAreaChart data={monthly} xKey="label" series={[{ key: "revenue", name: "Revenue", color: SERIES[5] }]} formatter={(v) => money(v)} />
        </ChartCard>
        <ChartCard title="Waste category distribution" subtitle="Actual kg collected by category" empty={cats.length === 0}>
          <DonutChart data={cats} formatter={(v) => `${v} kg`} />
        </ChartCard>
        <ChartCard title="Recycled vs non-recycled waste" subtitle="From processed recycling records" empty={!hasRecycling}>
          <DonutChart data={d.recycling} formatter={(v) => `${v} kg`} colors={recyclingColors} />
        </ChartCard>
        <ChartCard title="Collection request status distribution" subtitle="All requests by current status" empty={statusBars.length === 0}>
          <SimpleBarChart data={statusBars} xKey="name" layout="vertical" series={[{ key: "count", name: "Requests", color: SERIES[0] }]} />
        </ChartCard>
        <ChartCard title="Status share" subtitle="Proportion of requests by status" empty={statusDonut.length === 0}>
          <DonutChart data={statusDonut} colors={statusColors} />
        </ChartCard>
        <ChartCard title="Monthly waste collection" subtitle="Collected vs recycled kg per month">
          <SimpleBarChart data={monthly} xKey="label" series={[{ key: "collected", name: "Collected (kg)" }, { key: "recycled", name: "Recycled (kg)", color: SERIES[5] }]} formatter={(v) => `${v}`} />
        </ChartCard>
        <div className="card-eco overflow-hidden">
          <div className="p-5">
            <h3 className="font-semibold">Area-wise collection statistics</h3>
            <p className="text-xs text-base-content/60">Requests and collected weight by service area</p>
          </div>
          <div className="max-h-72 overflow-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Area</th>
                  <th className="text-right">Requests</th>
                  <th className="text-right">Completed</th>
                  <th className="text-right">Collected</th>
                </tr>
              </thead>
              <tbody>
                {d.areas.length === 0 && (
                  <tr><td colSpan={4} className="text-center text-base-content/50">No data yet</td></tr>
                )}
                {d.areas.map((a) => (
                  <tr key={`${a.name}-${a.city}`}>
                    <td>{a.name}<span className="text-xs text-base-content/50"> · {a.city}</span></td>
                    <td className="text-right">{a.requests}</td>
                    <td className="text-right">{a.completed}</td>
                    <td className="text-right">{kg(a.collected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card-eco overflow-hidden">
          <div className="p-5">
            <h3 className="font-semibold">Recycling center performance</h3>
            <p className="text-xs text-base-content/60">Weight received and recycling rate per facility</p>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Center</th>
                  <th className="text-right">Batches</th>
                  <th className="text-right">Received</th>
                  <th className="text-right">Recycled</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {d.centers.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-base-content/50">No recycling records yet</td></tr>
                )}
                {d.centers.map((c) => (
                  <tr key={c.name}>
                    <td>{c.name}</td>
                    <td className="text-right">{c.batches}</td>
                    <td className="text-right">{kg(c.received)}</td>
                    <td className="text-right">{kg(c.recycled)}</td>
                    <td className="min-w-28">
                      <div className="flex items-center gap-2">
                        <progress className="progress progress-success w-16" value={c.rate} max={100} />
                        <span className="text-xs">{Math.round(c.rate)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card-eco overflow-hidden">
          <div className="flex items-center justify-between p-5">
            <h3 className="font-semibold">Latest requests</h3>
            <Link href="/admin/requests" className="btn btn-ghost btn-sm text-primary">All requests <LuArrowRight /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <tbody>
                {d.recent.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    <td>
                      <Link href={`/admin/requests/${r._id}`} className="font-semibold text-primary">{r.requestNumber}</Link>
                      <p className="text-xs text-base-content/60">{r.customer.name}</p>
                    </td>
                    <td className="whitespace-nowrap text-xs">{fmtDate(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

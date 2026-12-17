"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LuCheckCheck, LuTrash2 } from "react-icons/lu";
import { api } from "@/lib/api";
import { qs, useApi } from "@/lib/useApi";
import type { Notification } from "@/lib/types";
import { fmtDate } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeletons";

type Res = { data: Notification[]; unread: number; meta: { total: number; page: number; totalPages: number } };

export default function NotificationsView() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data, loading, reload } = useApi<Res>(`/api/notifications${qs({ page, limit: 15, unread: unreadOnly ? "true" : "" })}`);

  async function markAll() {
    await api("/api/notifications/read-all", { method: "PATCH" });
    toast.success("All notifications marked as read");
    reload();
  }
  async function open(n: Notification) {
    if (!n.isRead) await api(`/api/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
    if (n.link) router.push(n.link);
    else reload();
  }
  async function remove(id: string) {
    await api(`/api/notifications/${id}`, { method: "DELETE" });
    reload();
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={data ? `${data.unread} unread` : undefined}
        action={
          <>
            <label className="label cursor-pointer gap-2 text-sm">
              <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} />
              Unread only
            </label>
            <button className="btn btn-outline btn-sm" onClick={markAll} disabled={!data?.unread}>
              <LuCheckCheck /> Mark all read
            </button>
          </>
        }
      />
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={2} />
        ) : !data?.data.length ? (
          <EmptyState title="No notifications" message="Updates about your requests will appear here." />
        ) : (
          <ul className="divide-y divide-base-200">
            {data.data.map((n) => (
              <li key={n._id} className={`flex items-start gap-3 p-4 ${n.isRead ? "" : "bg-primary/5"}`}>
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.isRead ? "bg-base-300" : "bg-primary"}`} />
                <button className="min-w-0 flex-1 text-left" onClick={() => open(n)}>
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-sm text-base-content/70">{n.message}</p>
                  <p className="mt-1 text-xs text-base-content/50">{fmtDate(n.createdAt, true)}</p>
                </button>
                <button className="btn btn-ghost btn-sm btn-square" onClick={() => remove(n._id)} aria-label="Delete notification">
                  <LuTrash2 />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && <Pagination page={page} totalPages={data.meta.totalPages} total={data.meta.total} onChange={setPage} />}
    </>
  );
}

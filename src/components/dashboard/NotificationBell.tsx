"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuBell, LuCheckCheck } from "react-icons/lu";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

export default function NotificationBell({ base }: { base: string }) {
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: Notification[]; unread: number }>("/api/notifications?limit=8");
      setItems(res.data);
      setUnread(res.unread);
    } catch {
      /* silent: bell is non-critical */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(load, 60_000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(first);
      clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  async function openItem(n: Notification) {
    if (!n.isRead) {
      api(`/api/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
      setItems((list) => list.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
    }
    (document.activeElement as HTMLElement | null)?.blur();
    if (n.link) router.push(n.link);
  }

  async function readAll() {
    await api("/api/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setItems((list) => list.map((x) => ({ ...x, isRead: true })));
    setUnread(0);
  }

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label={`Notifications (${unread} unread)`}>
        <div className="indicator">
          <LuBell size={20} />
          {unread > 0 && <span className="badge indicator-item badge-error badge-xs h-4 min-w-4 px-1 text-[10px]">{unread > 9 ? "9+" : unread}</span>}
        </div>
      </button>
      <div tabIndex={0} className="dropdown-content z-50 mt-3 w-80 max-w-[90vw] rounded-box border border-base-300 bg-base-100 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
          <p className="font-semibold">Notifications</p>
          {unread > 0 && (
            <button className="btn btn-ghost btn-xs" onClick={readAll}>
              <LuCheckCheck /> Mark all read
            </button>
          )}
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {loading && (
            <li className="space-y-2 p-4">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-4 w-1/2" />
            </li>
          )}
          {!loading && items.length === 0 && <li className="p-6 text-center text-sm text-base-content/60">You&apos;re all caught up 🎉</li>}
          {items.map((n) => (
            <li key={n._id}>
              <button onClick={() => openItem(n)} className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-base-200 ${n.isRead ? "" : "bg-primary/5"}`}>
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? "bg-transparent" : "bg-primary"}`} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{n.title}</span>
                  <span className="line-clamp-2 block text-xs text-base-content/70">{n.message}</span>
                  <span className="mt-1 block text-[11px] text-base-content/50">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={`${base}/notifications`} className="block border-t border-base-300 py-2.5 text-center text-sm font-medium text-primary hover:bg-base-200">
          View all notifications
        </Link>
      </div>
    </div>
  );
}

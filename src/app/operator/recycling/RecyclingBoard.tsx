"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { LuCircleCheck, LuRecycle, LuSearch } from "react-icons/lu";
import { api } from "@/lib/api";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { CollectionRequest, Paginated, RecyclingCenter, RequestItem } from "@/lib/types";
import { cn, fmtDate, kg, money } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeletons";

const round2 = (n: number) => Math.round(n * 100) / 100;

function ItemForm({ req, item, centers, onSaved }: { req: CollectionRequest; item: RequestItem; centers: RecyclingCenter[]; onSaved: (r: CollectionRequest) => void }) {
  const [rec, setRec] = useState(item.recyclableWeight !== null ? String(item.recyclableWeight) : "");
  const [non, setNon] = useState(item.nonRecyclableWeight !== null ? String(item.nonRecyclableWeight) : "");
  const [center, setCenter] = useState(item.recyclingCenter?.id || "");
  const [notes, setNotes] = useState(item.processingNotes || "");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const actual = item.actualWeight || 0;

  // Typing one side auto-fills the other so the total always matches
  const onRec = (v: string) => {
    setRec(v);
    if (v !== "" && !Number.isNaN(Number(v))) setNon(String(Math.max(0, round2(actual - Number(v)))));
  };

  async function save() {
    const r = Number(rec);
    const n = Number(non);
    if (rec === "" || non === "" || Number.isNaN(r) || Number.isNaN(n)) return setErr("Enter both weights");
    if (r < 0 || n < 0) return setErr("Weights cannot be negative");
    if (Math.abs(round2(r + n) - round2(actual)) > 0.01) return setErr(`Recyclable + non-recyclable must equal ${actual} kg`);
    if (notes.trim().length < 3) return setErr("Add short processing notes");
    setErr(null);
    setSaving(true);
    try {
      const res = await api<{ data: CollectionRequest; message: string }>(`/api/requests/${req._id}/recycling`, {
        method: "PATCH",
        body: { itemId: item._id, recyclableWeight: r, nonRecyclableWeight: n, recyclingCenterId: center, processingNotes: notes },
      });
      onSaved(res.data);
      toast.success(res.message);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const sum = round2((Number(rec) || 0) + (Number(non) || 0));
  return (
    <div className={cn("rounded-xl border p-4", item.processingStatus === "PROCESSED" ? "border-success/40 bg-success/5" : "border-base-300")}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {item.name} <span className="font-normal text-base-content/60">· collected {kg(actual)}</span>
        </p>
        <StatusBadge status={item.processingStatus} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Recyclable (kg)</legend>
          <input type="number" min={0} step={0.1} className="input input-sm w-full" value={rec} onChange={(e) => onRec(e.target.value)} />
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Non-recyclable (kg)</legend>
          <input type="number" min={0} step={0.1} className="input input-sm w-full" value={non} onChange={(e) => setNon(e.target.value)} />
        </fieldset>
        <fieldset className="fieldset lg:col-span-2">
          <legend className="fieldset-legend">Recycling center (optional)</legend>
          <select className="select select-sm w-full" value={center} onChange={(e) => setCenter(e.target.value)}>
            <option value="">— None —</option>
            {centers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.city})
              </option>
            ))}
          </select>
        </fieldset>
        <fieldset className="fieldset sm:col-span-2 lg:col-span-3">
          <legend className="fieldset-legend">Processing notes</legend>
          <input className="input input-sm w-full" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Sorted PET & HDPE, labels removed" />
        </fieldset>
        <div className="flex items-end">
          <button className="btn btn-primary btn-sm w-full" onClick={save} disabled={saving || req.status !== "PAID"}>
            {saving && <span className="loading loading-spinner loading-xs" />}
            {item.processingStatus === "PROCESSED" ? "Update" : "Mark processed"}
          </button>
        </div>
      </div>
      <p className={cn("mt-2 text-xs", Math.abs(sum - actual) > 0.01 ? "text-warning" : "text-success")}>
        Total: {sum} / {actual} kg {Math.abs(sum - actual) > 0.01 ? "— must match collected weight" : "✓"}
      </p>
      {err && <p className="mt-1 text-sm text-error">{err}</p>}
    </div>
  );
}

export default function RecyclingBoard() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"PAID" | "COMPLETED">("PAID");
  const [page, setPage] = useState(1);
  const [searchRaw, setSearch] = useState("");
  const search = useDebounced(searchRaw);
  const { data, loading, error, reload, setData } = useApi<Paginated<CollectionRequest>>(`/api/requests/operator/recycling${qs({ status: tab, page, limit: 5, search })}`);
  const { data: centersRes } = useApi<{ data: RecyclingCenter[] }>("/api/recycling-centers/active");
  const centers = centersRes?.data || [];
  // undefined = user hasn't chosen yet (auto-open a single result); null = explicitly collapsed
  const [chosenId, setOpenId] = useState<string | null | undefined>(params.get("request") ?? undefined);
  const openId = chosenId !== undefined ? chosenId : data?.data.length === 1 ? data.data[0]._id : null;
  const [completeId, setCompleteId] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const replace = (r: CollectionRequest) => setData((d) => (d ? { ...d, data: d.data.map((x) => (x._id === r._id ? r : x)) } : d));

  async function complete() {
    if (!completeId) return;
    setCompleting(true);
    try {
      const res = await api<{ message: string }>(`/api/requests/${completeId}/complete`, { method: "PATCH" });
      toast.success(res.message);
      setCompleteId(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCompleting(false);
    }
  }

  return (
    <>
      <PageHeader title="Waste sorting & recycling" subtitle="Record how paid collections were processed, then mark them as completed." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="tabs tabs-box w-fit">
          <button role="tab" className={cn("tab", tab === "PAID" && "tab-active")} onClick={() => { setTab("PAID"); setPage(1); }}>
            Awaiting processing
          </button>
          <button role="tab" className={cn("tab", tab === "COMPLETED" && "tab-active")} onClick={() => { setTab("COMPLETED"); setPage(1); }}>
            Completed
          </button>
        </div>
        <label className="input w-full sm:max-w-xs">
          <LuSearch className="opacity-50" />
          <input type="search" placeholder="Request number…" value={searchRaw} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
      </div>

      {loading ? (
        <div className="card-eco"><TableSkeleton rows={4} cols={4} /></div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : !data?.data.length ? (
        <div className="card-eco">
          <EmptyState title={tab === "PAID" ? "Nothing to process" : "No completed requests yet"} message={tab === "PAID" ? "Paid collections assigned to you will appear here." : undefined} />
        </div>
      ) : (
        <div className="space-y-4">
          {data.data.map((r) => {
            const done = r.items.filter((i) => i.processingStatus === "PROCESSED").length;
            const allDone = done === r.items.length;
            const isOpen = openId === r._id;
            return (
              <div key={r._id} className="card-eco overflow-hidden">
                <button className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left" onClick={() => setOpenId(isOpen ? null : r._id)}>
                  <div>
                    <p className="font-semibold">
                      {r.requestNumber} <span className="font-normal text-base-content/60">· {r.customer.name}</span>
                    </p>
                    <p className="text-sm text-base-content/60">
                      {kg(r.items.reduce((s, i) => s + (i.actualWeight || 0), 0))} collected · paid {money(r.finalFee)} · {fmtDate(r.paidAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm">{done}/{r.items.length} processed</span>
                    <progress className="progress progress-success w-24" value={done} max={r.items.length} />
                    <StatusBadge status={r.status} />
                  </div>
                </button>
                {isOpen && (
                  <div className="space-y-3 border-t border-base-300 p-5">
                    {r.items.map((i) => (
                      <ItemForm key={`${i._id}-${i.processingStatus}`} req={r} item={i} centers={centers} onSaved={replace} />
                    ))}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <Link href={`/operator/requests/${r._id}`} className="btn btn-ghost btn-sm">View request</Link>
                      {r.status === "PAID" && (
                        <button className="btn btn-success" disabled={!allDone} onClick={() => setCompleteId(r._id)} title={allDone ? "" : "Process all categories first"}>
                          <LuCircleCheck /> Mark request completed
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {data && <Pagination page={page} totalPages={data.meta.totalPages} total={data.meta.total} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(completeId)}
        title="Mark request as completed?"
        message={<span className="flex items-center gap-2"><LuRecycle className="text-success" /> The customer will be notified and the recycling summary becomes visible.</span>}
        confirmText="Complete request"
        loading={completing}
        onConfirm={complete}
        onClose={() => setCompleteId(null)}
      />
    </>
  );
}

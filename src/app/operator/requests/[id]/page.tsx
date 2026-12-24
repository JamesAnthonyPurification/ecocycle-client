"use client";
import { use, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { LuArrowLeft, LuCalendarCheck, LuScale, LuReceipt, LuRecycle, LuCircleCheck } from "react-icons/lu";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { CollectionRequest } from "@/lib/types";
import { TIME_SLOTS, cn, fmtDate, kg, money, todayISO } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ImageUpload from "@/components/ui/ImageUpload";
import { PageSkeleton } from "@/components/ui/Skeletons";
import RequestInfo from "@/components/dashboard/RequestInfo";
import StatusTimeline from "@/components/dashboard/StatusTimeline";

const toDateInput = (d?: string) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function OperatorRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, setData } = useApi<{ data: CollectionRequest }>(`/api/requests/${id}`);
  const req = data?.data;

  // schedule
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  // collection
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [proof, setProof] = useState("");
  const [notes, setNotes] = useState("");
  const [collectedAt, setCollectedAt] = useState(todayISO());
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmCollect, setConfirmCollect] = useState(false);

  // Re-initialise the form whenever a new version of the request arrives (adjusting state during render)
  const [syncedReq, setSyncedReq] = useState<CollectionRequest | undefined>(undefined);
  if (req && req !== syncedReq) {
    setSyncedReq(req);
    setDate(toDateInput(req.schedule?.date || req.pickup.preferredDate));
    setSlot(req.schedule?.timeSlot || req.pickup.timeSlot);
    setWeights(Object.fromEntries(req.items.map((i) => [i._id, i.actualWeight !== null ? String(i.actualWeight) : ""])));
  }

  if (loading) return <PageSkeleton />;
  if (error || !req) return <div className="alert alert-error">{error || "Request not found"}</div>;

  const update = (r: CollectionRequest) => setData({ data: { ...r, payments: req.payments } });

  async function saveSchedule() {
    const e: Record<string, string> = {};
    if (!date) e.date = "Select a date";
    else if (date < todayISO()) e.date = "Date cannot be in the past";
    if (!slot) e.slot = "Select a time slot";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy("schedule");
    try {
      const res = await api<{ data: CollectionRequest; message: string }>(`/api/requests/${id}/schedule`, { method: "PATCH", body: { date, timeSlot: slot } });
      update(res.data);
      toast.success(res.message);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function validateCollection() {
    const e: Record<string, string> = {};
    let total = 0;
    req!.items.forEach((i) => {
      const v = weights[i._id];
      const n = Number(v);
      if (v === "" || v === undefined || Number.isNaN(n)) e[i._id] = "Enter the actual weight";
      else if (n < 0) e[i._id] = "Cannot be negative";
      else if (n > 10000) e[i._id] = "Too large";
      else total += n;
    });
    if (Object.keys(e).length === 0 && total <= 0) e.total = "Total collected weight must be greater than 0";
    if (!collectedAt) e.collectedAt = "Select collection date";
    else if (collectedAt > todayISO()) e.collectedAt = "Cannot be in the future";
    setErrs(e);
    return Object.keys(e).length === 0;
  }

  async function saveCollection() {
    setBusy("collect");
    try {
      const res = await api<{ data: CollectionRequest; message: string }>(`/api/requests/${id}/collect`, {
        method: "PATCH",
        body: {
          items: req!.items.map((i) => ({ itemId: i._id, actualWeight: Number(weights[i._id]) })),
          proofImage: proof,
          notes,
          // Today: omit it so the server records the exact time with its own clock (the browser clock may be wrong)
          ...(collectedAt === todayISO() ? {} : { collectedAt }),
        },
      });
      update(res.data);
      setConfirmCollect(false);
      toast.success(res.message);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function confirmFee() {
    setBusy("fee");
    try {
      const res = await api<{ data: CollectionRequest; message: string }>(`/api/requests/${id}/confirm-fee`, { method: "PATCH" });
      update(res.data);
      toast.success(res.message);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const previewFee = req.items.reduce((s, i) => s + (Number(weights[i._id]) || 0) * i.pricePerKg, 0);

  return (
    <>
      <Link href="/operator/requests" className="btn btn-ghost btn-sm mb-4">
        <LuArrowLeft /> Assigned requests
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">{req.requestNumber}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusBadge status={req.status} />
          <StatusBadge status={req.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* STEP 2: confirm schedule */}
          {["APPROVED", "SCHEDULED"].includes(req.status) && (
            <div className="card-eco border-l-4 border-l-info p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuCalendarCheck className="text-info" /> {req.status === "APPROVED" ? "Confirm pickup schedule" : "Update pickup schedule"}
              </h3>
              <p className="mt-1 text-sm text-base-content/60">
                Customer prefers {fmtDate(req.pickup.preferredDate)} · {req.pickup.timeSlot}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <fieldset className="fieldset">
                  <legend className="fieldset-legend">Confirmed date</legend>
                  <input type="date" min={todayISO()} className={cn("input w-full", errs.date && "input-error")} value={date} onChange={(e) => setDate(e.target.value)} />
                  {errs.date && <p className="text-xs text-error">{errs.date}</p>}
                </fieldset>
                <fieldset className="fieldset">
                  <legend className="fieldset-legend">Time slot</legend>
                  <select className={cn("select w-full", errs.slot && "select-error")} value={slot} onChange={(e) => setSlot(e.target.value)}>
                    <option value="">Select slot</option>
                    {TIME_SLOTS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  {errs.slot && <p className="text-xs text-error">{errs.slot}</p>}
                </fieldset>
              </div>
              <button className="btn btn-info mt-4" onClick={saveSchedule} disabled={busy === "schedule"}>
                {busy === "schedule" && <span className="loading loading-spinner loading-sm" />} Save schedule
              </button>
            </div>
          )}

          {/* STEP 3: record collection */}
          {req.status === "SCHEDULED" && (
            <div className="card-eco border-l-4 border-l-primary p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuScale className="text-primary" /> Record waste collection
              </h3>
              <p className="mt-1 text-sm text-base-content/60">Enter the actual weight for each category after weighing. Prices are fixed from the request.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th className="text-right">Estimated</th>
                      <th>Actual weight (kg)</th>
                      <th className="text-right">Saved price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {req.items.map((i) => (
                      <tr key={i._id}>
                        <td className="font-medium">{i.name}</td>
                        <td className="text-right">{kg(i.estimatedWeight)}</td>
                        <td>
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            className={cn("input input-sm w-28", errs[i._id] && "input-error")}
                            value={weights[i._id] ?? ""}
                            onChange={(e) => setWeights((w) => ({ ...w, [i._id]: e.target.value }))}
                            aria-label={`Actual weight for ${i.name}`}
                          />
                          {errs[i._id] && <p className="text-xs text-error">{errs[i._id]}</p>}
                        </td>
                        <td className="text-right">{money(i.pricePerKg)}/kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {errs.total && <p className="mt-2 text-sm text-error">{errs.total}</p>}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <fieldset className="fieldset">
                  <legend className="fieldset-legend">Collection date</legend>
                  <input type="date" max={todayISO()} className={cn("input w-full", errs.collectedAt && "input-error")} value={collectedAt} onChange={(e) => setCollectedAt(e.target.value)} />
                  {errs.collectedAt && <p className="text-xs text-error">{errs.collectedAt}</p>}
                </fieldset>
                <div>
                  <p className="mb-2 text-sm font-medium">Collection proof (optional)</p>
                  <ImageUpload compact folder="proofs" value={proof} onChange={setProof} label="Upload proof" />
                </div>
                <fieldset className="fieldset sm:col-span-2">
                  <legend className="fieldset-legend">Collection notes (optional)</legend>
                  <textarea className="textarea w-full" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Condition of waste, access notes…" />
                </fieldset>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-base-200 p-3">
                <span className="text-sm">
                  Fee preview (calculated by the server): <strong>{money(previewFee)}</strong>
                </span>
                <button className="btn btn-primary" onClick={() => validateCollection() && setConfirmCollect(true)}>
                  Save collection
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: confirm final fee */}
          {req.status === "COLLECTED" && (
            <div className="card-eco border-l-4 border-l-warning p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <LuReceipt className="text-warning" /> Confirm final fee
              </h3>
              <p className="mt-1 text-sm text-base-content/60">Final Fee = Σ (actual weight × saved price per kg) — calculated on the server.</p>
              <ul className="mt-3 space-y-1 text-sm">
                {req.items.map((i) => (
                  <li key={i._id} className="flex justify-between">
                    <span>{i.name}: {kg(i.actualWeight)} × {money(i.pricePerKg)}</span>
                    <span>{money((i.actualWeight || 0) * i.pricePerKg)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-base-300 pt-3">
                <span className="font-semibold">Final fee</span>
                <span className="font-display text-2xl font-bold">{money(req.finalFee)}</span>
              </div>
              <button className="btn btn-warning mt-4" onClick={confirmFee} disabled={busy === "fee"}>
                {busy === "fee" && <span className="loading loading-spinner loading-sm" />} Confirm & request payment
              </button>
            </div>
          )}

          {req.status === "AWAITING_PAYMENT" && <div className="alert alert-warning alert-soft">Waiting for the customer to pay {money(req.finalFee)}.</div>}

          {req.status === "PAID" && (
            <div className="alert alert-success alert-soft flex flex-wrap justify-between">
              <span className="flex items-center gap-2"><LuRecycle /> Payment verified. Record sorting & recycling to complete this request.</span>
              <Link href={`/operator/recycling?request=${req._id}`} className="btn btn-success btn-sm">Record recycling</Link>
            </div>
          )}
          {req.status === "COMPLETED" && (
            <div className="alert alert-success alert-soft">
              <LuCircleCheck /> This request is completed.
            </div>
          )}

          <RequestInfo req={req} />
        </div>
        <div className="card-eco h-fit p-5">
          <h3 className="mb-4 font-semibold">Progress</h3>
          <StatusTimeline status={req.status} history={req.statusHistory} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmCollect}
        title="Save collection record?"
        message={`Total ${kg(req.items.reduce((s, i) => s + (Number(weights[i._id]) || 0), 0))} collected. The request will be marked COLLECTED and the final fee calculated. Weights can't be changed afterwards.`}
        confirmText="Save collection"
        loading={busy === "collect"}
        onConfirm={saveCollection}
        onClose={() => setConfirmCollect(false)}
      />
    </>
  );
}

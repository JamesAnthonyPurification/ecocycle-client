"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LuArrowLeft, LuUserCheck, LuBan, LuX, LuTrash2 } from "react-icons/lu";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { AppUser, CollectionRequest } from "@/lib/types";
import { fmtDate } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PageSkeleton } from "@/components/ui/Skeletons";
import RequestInfo from "@/components/dashboard/RequestInfo";
import StatusTimeline from "@/components/dashboard/StatusTimeline";

const BEFORE_COLLECTION = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function AdminRequestDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, loading, error, reload } = useApi<{ data: CollectionRequest }>(`/api/requests/${id}`);
  const req = data?.data;
  const canAssign = Boolean(req && BEFORE_COLLECTION.includes(req.status));
  const ops = useApi<{ data: (AppUser & { activeJobs: number })[] }>(canAssign ? "/api/operators/active" : null);

  const [operatorId, setOperatorId] = useState("");
  const [dialog, setDialog] = useState<null | "approve" | "reject" | "cancel" | "delete">(null);
  const [reason, setReason] = useState("");
  const [reasonErr, setReasonErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <PageSkeleton />;
  if (error || !req) return <div className="alert alert-error">{error || "Request not found"}</div>;

  async function run(action: "approve" | "reject" | "cancel" | "delete") {
    if (action === "reject" && reason.trim().length < 5) return setReasonErr("Rejection reason must be at least 5 characters");
    setBusy(true);
    try {
      if (action === "delete") {
        await api(`/api/requests/${id}`, { method: "DELETE" });
        toast.success("Request deleted");
        router.push("/admin/requests");
        return;
      }
      const body = action === "approve" ? { operatorId } : { reason };
      const res = await api<{ message: string }>(`/api/requests/${id}/${action}`, { method: "PATCH", body });
      toast.success(res.message);
      setDialog(null);
      setReason("");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const isReassign = req.status !== "REQUESTED";
  const deletable = ["REQUESTED", "REJECTED", "CANCELLED"].includes(req.status) && !req.payments?.length && !req.collection?.collectedAt;
  const selectedOp = ops.data?.data.find((o) => o._id === operatorId);

  return (
    <>
      <Link href="/admin/requests" className="btn btn-ghost btn-sm mb-4"><LuArrowLeft /> All requests</Link>
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{req.requestNumber}</h1>
          <p className="mt-1 text-sm text-base-content/60">Submitted by {req.customer.name} · {fmtDate(req.createdAt, true)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={req.status} />
            <StatusBadge status={req.paymentStatus} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {BEFORE_COLLECTION.includes(req.status) && (
            <>
              <button className="btn btn-outline btn-error" onClick={() => { setReason(""); setReasonErr(""); setDialog("reject"); }}><LuBan /> Reject</button>
              {req.status !== "REQUESTED" && <button className="btn btn-ghost" onClick={() => { setReason(""); setDialog("cancel"); }}><LuX /> Cancel</button>}
            </>
          )}
          {deletable && <button className="btn btn-ghost text-error" onClick={() => setDialog("delete")}><LuTrash2 /> Delete</button>}
        </div>
      </div>

      {canAssign && (
        <div className="card-eco mb-6 border-l-4 border-l-primary p-5">
          <h3 className="flex items-center gap-2 font-semibold">
            <LuUserCheck className="text-primary" /> {isReassign ? "Reassign operator" : "Approve & assign operator"}
          </h3>
          <p className="mt-1 text-sm text-base-content/60">
            {isReassign ? `Currently assigned to ${req.operator?.name}. Reassigning resets the schedule so the new operator can confirm it.` : "Review the customer's request below, choose an active operator and approve."}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <select className="select w-full sm:max-w-md" value={operatorId} onChange={(e) => setOperatorId(e.target.value)} disabled={ops.loading} aria-label="Select operator">
              <option value="">{ops.loading ? "Loading operators…" : "Select an active operator"}</option>
              {ops.data?.data
                .filter((o) => o._id !== req.operator?.id)
                .map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.name} — {o.activeJobs} active job(s)
                  </option>
                ))}
            </select>
            <button className="btn btn-primary" disabled={!operatorId} onClick={() => setDialog("approve")}>
              {isReassign ? "Reassign" : "Approve request"}
            </button>
          </div>
          {ops.data && ops.data.data.length === 0 && (
            <p className="mt-2 text-sm text-warning">No active operators. <Link href="/admin/operators" className="link">Create one</Link> first.</p>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RequestInfo req={req} />
        </div>
        <div className="space-y-6">
          <div className="card-eco p-5">
            <h3 className="mb-4 font-semibold">Status timeline</h3>
            <StatusTimeline status={req.status} history={req.statusHistory} />
          </div>
          {req.payments && req.payments.length > 0 && (
            <div className="card-eco p-5">
              <h3 className="mb-3 font-semibold">Payment records</h3>
              <ul className="space-y-2 text-sm">
                {req.payments.map((p) => (
                  <li key={p._id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs">{p.transactionId || p.sessionId.slice(0, 18) + "…"}</span>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "approve"}
        title={isReassign ? "Reassign operator?" : "Approve this request?"}
        message={`${selectedOp?.name || "The operator"} will be assigned to ${req.requestNumber}. The customer and operator will be notified.`}
        confirmText={isReassign ? "Reassign" : "Approve & assign"}
        loading={busy}
        onConfirm={() => run("approve")}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog open={dialog === "reject"} danger title="Reject request" message="The customer will be notified with your reason." confirmText="Reject request" loading={busy} onConfirm={() => run("reject")} onClose={() => setDialog(null)}>
        <textarea className={`textarea w-full ${reasonErr ? "textarea-error" : ""}`} rows={3} maxLength={500} placeholder="Reason for rejection (required)" value={reason} onChange={(e) => { setReason(e.target.value); setReasonErr(""); }} />
        {reasonErr && <p className="mt-1 text-xs text-error">{reasonErr}</p>}
      </ConfirmDialog>
      <ConfirmDialog open={dialog === "cancel"} danger title="Cancel request" message="Cancel this request before collection? Customer and operator will be notified." confirmText="Cancel request" loading={busy} onConfirm={() => run("cancel")} onClose={() => setDialog(null)}>
        <textarea className="textarea w-full" rows={2} maxLength={500} placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
      <ConfirmDialog open={dialog === "delete"} danger title="Delete request permanently?" message="Only requests without collection or payment records can be deleted. This cannot be undone." confirmText="Delete" loading={busy} onConfirm={() => run("delete")} onClose={() => setDialog(null)} />
    </>
  );
}

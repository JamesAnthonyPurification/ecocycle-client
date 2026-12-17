"use client";
import { use, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { LuArrowLeft, LuCreditCard, LuX, LuShieldCheck } from "react-icons/lu";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { CollectionRequest } from "@/lib/types";
import { fmtDate, money } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PageSkeleton } from "@/components/ui/Skeletons";
import RequestInfo from "@/components/dashboard/RequestInfo";
import StatusTimeline from "@/components/dashboard/StatusTimeline";

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function CustomerRequestDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, reload } = useApi<{ data: CollectionRequest }>(`/api/requests/${id}`);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);

  if (loading) return <PageSkeleton />;
  if (error || !data)
    return (
      <div className="alert alert-error">
        {error || "Request not found"} <Link href="/dashboard/requests" className="link">Back to requests</Link>
      </div>
    );
  const req = data.data;

  async function cancel() {
    setBusy(true);
    try {
      await api(`/api/requests/${id}/cancel`, { method: "PATCH", body: { reason } });
      toast.success("Request cancelled");
      setCancelOpen(false);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setPaying(true);
    try {
      const res = await api<{ data: { url: string } }>("/api/payments/checkout", { method: "POST", body: { requestId: id } });
      window.location.href = res.data.url; // Redirect to Stripe Checkout
    } catch (e) {
      toast.error((e as Error).message);
      setPaying(false);
    }
  }

  const canPay = req.status === "AWAITING_PAYMENT" && req.paymentStatus !== "PAID";

  return (
    <>
      <Link href="/dashboard/requests" className="btn btn-ghost btn-sm mb-4">
        <LuArrowLeft /> My requests
      </Link>
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{req.requestNumber}</h1>
          <p className="mt-1 text-sm text-base-content/60">Submitted {fmtDate(req.createdAt, true)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={req.status} />
            <StatusBadge status={req.paymentStatus} />
          </div>
        </div>
        {CANCELLABLE.includes(req.status) && (
          <button className="btn btn-outline btn-error" onClick={() => setCancelOpen(true)}>
            <LuX /> Cancel request
          </button>
        )}
      </div>

      {canPay && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-warning/40 bg-warning/10 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">Final collection fee is ready</p>
            <p className="text-sm text-base-content/70">
              Based on the actual weight collected: <span className="font-display text-xl font-bold text-base-content">{money(req.finalFee)}</span>
            </p>
            {req.paymentStatus === "FAILED" && <p className="mt-1 text-sm text-error">Your last payment attempt failed or was cancelled. You can try again.</p>}
          </div>
          <button className="btn btn-primary" onClick={pay} disabled={paying}>
            {paying ? <span className="loading loading-spinner loading-sm" /> : <LuCreditCard />}
            {req.paymentStatus === "FAILED" ? "Retry payment" : "Pay now"}
          </button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RequestInfo req={req} showCustomer={false} />
        </div>
        <div className="space-y-6">
          <div className="card-eco p-5">
            <h3 className="mb-4 font-semibold">Progress</h3>
            <StatusTimeline status={req.status} history={req.statusHistory} />
          </div>
          {req.payments && req.payments.length > 0 && (
            <div className="card-eco p-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <LuShieldCheck className="text-primary" /> Payment attempts
              </h3>
              <ul className="space-y-2 text-sm">
                {req.payments.map((p) => (
                  <li key={p._id} className="flex items-center justify-between gap-2">
                    <span>
                      {money(p.amount)} <span className="text-xs text-base-content/50">· {fmtDate(p.createdAt, true)}</span>
                    </span>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        danger
        title="Cancel this request?"
        message="You can cancel only before collection starts. This cannot be undone."
        confirmText="Yes, cancel request"
        loading={busy}
        onConfirm={cancel}
        onClose={() => setCancelOpen(false)}
      >
        <textarea className="textarea w-full" rows={2} maxLength={500} placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
      </ConfirmDialog>
    </>
  );
}

"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuCircleCheckBig, LuCircleX, LuClock, LuRotateCcw } from "react-icons/lu";
import { api } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { fmtDate, money } from "@/lib/utils";

type Result = { status: "PAID" | "PENDING" | "FAILED" | "CANCELLED"; payment: Payment };

/**
 * Stripe redirects here. This page NEVER decides the outcome itself: it asks the backend,
 * which re-verifies the session directly with Stripe before marking anything as paid.
 */
function ResultInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const paymentId = params.get("payment_id");
  const cancelled = params.get("cancelled") === "1";
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attempts = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    async function run() {
      try {
        let res: { data: Result };
        if (cancelled && paymentId) {
          res = await api<{ data: Result }>("/api/payments/cancel", { method: "POST", body: { paymentId } });
        } else if (sessionId) {
          res = await api<{ data: Result }>("/api/payments/verify", { method: "POST", body: { sessionId } });
        } else {
          throw new Error("Missing payment reference");
        }
        setResult(res.data);
        // Async payment methods may take a moment - poll a few times
        if (res.data.status === "PENDING" && attempts.current < 5) {
          attempts.current += 1;
          timer = setTimeout(run, 2500);
        }
      } catch (e) {
        setError((e as Error).message);
      }
    }
    run();
    return () => clearTimeout(timer);
  }, [sessionId, paymentId, cancelled]);

  if (error)
    return (
      <Card icon={<LuCircleX size={42} />} tone="error" title="We couldn't verify this payment" text={error}>
        <Link href="/dashboard/requests" className="btn btn-primary">My requests</Link>
      </Card>
    );

  if (!result)
    return (
      <Card icon={<span className="loading loading-spinner loading-lg" />} tone="info" title="Verifying your payment…" text="Please wait while we confirm the transaction with Stripe. Don't close this page." />
    );

  const p = result.payment;
  const requestLink = `/dashboard/requests/${p.request}`;

  if (result.status === "PAID")
    return (
      <Card icon={<LuCircleCheckBig size={42} />} tone="success" title="Payment successful" text={`Your payment of ${money(p.amount)} for ${p.requestNumber} was verified.`}>
        <div className="card-eco w-full p-4 text-left text-sm">
          <p className="flex justify-between gap-3"><span className="text-base-content/60">Transaction ID</span><span className="break-all font-mono text-xs">{p.transactionId}</span></p>
          <p className="mt-2 flex justify-between"><span className="text-base-content/60">Paid at</span><span>{fmtDate(p.paidAt, true)}</span></p>
        </div>
        <Link href={requestLink} className="btn btn-primary">View request</Link>
        <Link href="/dashboard/payments" className="btn btn-outline">Payment history</Link>
      </Card>
    );

  if (result.status === "PENDING")
    return (
      <Card icon={<LuClock size={42} />} tone="warning" title="Payment is processing" text="Stripe hasn't confirmed this payment yet. We'll update your request automatically once it's verified.">
        <Link href={requestLink} className="btn btn-primary">View request</Link>
      </Card>
    );

  return (
    <Card
      icon={<LuCircleX size={42} />}
      tone="error"
      title={result.status === "CANCELLED" ? "Payment cancelled" : "Payment failed"}
      text="No money was taken and your request is still awaiting payment. You can try again at any time."
    >
      <Link href={requestLink} className="btn btn-primary">
        <LuRotateCcw /> Retry payment
      </Link>
    </Card>
  );
}

function Card({ icon, tone, title, text, children }: { icon: React.ReactNode; tone: "success" | "error" | "warning" | "info"; title: string; text: string; children?: React.ReactNode }) {
  const tones = { success: "bg-success/15 text-success", error: "bg-error/15 text-error", warning: "bg-warning/15 text-warning", info: "bg-info/15 text-info" };
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center">
      <div className={`grid h-20 w-20 place-items-center rounded-full ${tones[tone]}`}>{icon}</div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-base-content/70">{text}</p>
      {children && <div className="flex w-full flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<div className="grid min-h-[50vh] place-items-center"><span className="loading loading-spinner loading-lg text-primary" /></div>}>
      <ResultInner />
    </Suspense>
  );
}

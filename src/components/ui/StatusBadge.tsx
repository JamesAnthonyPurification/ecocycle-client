import { statusLabel } from "@/lib/utils";

const MAP: Record<string, string> = {
  REQUESTED: "badge-info badge-soft",
  APPROVED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  REJECTED: "badge-error badge-soft",
  SCHEDULED: "bg-cyan-100 text-cyan-800 border-cyan-200",
  COLLECTED: "bg-violet-100 text-violet-800 border-violet-200",
  AWAITING_PAYMENT: "badge-warning badge-soft",
  PAID: "badge-success badge-soft",
  COMPLETED: "bg-emerald-600 text-white border-emerald-600",
  CANCELLED: "bg-base-300 text-base-content/70 border-base-300",
  // payment
  UNPAID: "bg-base-200 text-base-content/70 border-base-300",
  PENDING: "badge-warning badge-soft",
  FAILED: "badge-error badge-soft",
  PROCESSED: "badge-success badge-soft",
  ACTIVE: "badge-success badge-soft",
  INACTIVE: "bg-base-300 text-base-content/70 border-base-300",
};

export default function StatusBadge({ status, className = "" }: { status: string; className?: string }) {
  return (
    <span className={`badge badge-sm whitespace-nowrap border font-medium ${MAP[status] || "badge-ghost"} ${className}`}>
      {statusLabel(status)}
    </span>
  );
}

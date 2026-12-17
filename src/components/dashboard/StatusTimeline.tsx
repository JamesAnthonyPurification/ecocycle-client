import { LuCheck, LuX } from "react-icons/lu";
import { fmtDate, statusLabel } from "@/lib/utils";

const FLOW = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

type Hist = { status: string; note?: string; by?: string; at: string };

export default function StatusTimeline({ status, history = [] }: { status: string; history?: Hist[] }) {
  const terminal = status === "REJECTED" || status === "CANCELLED";
  const lastOf = (s: string) => [...history].reverse().find((h) => h.status === s);
  // For rejected/cancelled requests show the steps reached, then the terminal state
  const reachedIdx = terminal
    ? Math.max(...history.filter((h) => FLOW.includes(h.status)).map((h) => FLOW.indexOf(h.status)), 0)
    : FLOW.indexOf(status);
  const steps = terminal ? [...FLOW.slice(0, reachedIdx + 1), status] : FLOW;

  return (
    <ul className="timeline timeline-vertical timeline-compact -ml-2">
      {steps.map((s, i) => {
        const isTerminal = terminal && i === steps.length - 1;
        const done = isTerminal || i <= reachedIdx;
        const current = !terminal && i === reachedIdx;
        const h = lastOf(s);
        return (
          <li key={s}>
            {i > 0 && <hr className={done ? (isTerminal ? "bg-error" : "bg-primary") : ""} />}
            <div className="timeline-middle">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-xs ${
                  isTerminal ? "bg-error text-error-content" : done ? "bg-primary text-primary-content" : "bg-base-300 text-base-content/40"
                } ${current ? "ring-4 ring-primary/20" : ""}`}
              >
                {isTerminal ? <LuX /> : done ? <LuCheck /> : i + 1}
              </span>
            </div>
            <div className="timeline-end mb-5 ml-2">
              <p className={`text-sm font-semibold ${done ? "" : "text-base-content/40"}`}>{statusLabel(s)}</p>
              {h && (
                <p className="text-xs text-base-content/60">
                  {fmtDate(h.at, true)}
                  {h.by ? ` · ${h.by}` : ""}
                </p>
              )}
              {h?.note && <p className="mt-0.5 max-w-xs text-xs text-base-content/70">{h.note}</p>}
            </div>
            {i < steps.length - 1 && <hr className={i < reachedIdx ? "bg-primary" : ""} />}
          </li>
        );
      })}
    </ul>
  );
}

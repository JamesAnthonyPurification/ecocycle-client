import type { IconType } from "react-icons";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon: IconType;
  tone?: "primary" | "secondary" | "accent" | "info" | "warning" | "success" | "error" | "neutral";
  hint?: string;
}) {
  const tones: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    accent: "bg-accent/15 text-amber-700",
    info: "bg-info/10 text-info",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
    error: "bg-error/10 text-error",
    neutral: "bg-neutral/10 text-neutral",
  };
  return (
    <div className="card-eco flex h-full items-start gap-4 p-5">
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-base-content/60">{label}</p>
        <p className="mt-1 truncate font-display text-2xl font-bold">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-base-content/50">{hint}</p>}
      </div>
    </div>
  );
}

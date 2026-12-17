"use client";
/**
 * Chart kit (Recharts). Colour rules:
 *  - categorical hues in a FIXED order (validated reference palette), never cycled by rank
 *  - single axis only, thin marks, 4px rounded bar ends, recessive grid
 *  - tooltip on every chart; legend whenever there are >= 2 series
 */
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const AXIS = { fontSize: 12, fill: "#5b6b61" };
const GRID = "#e5ece7";

/** Assigns colours by entity name in a fixed order so the same entity keeps its colour. */
export function colorFor(names: string[]) {
  const map: Record<string, string> = {};
  names.forEach((n, i) => (map[n] = SERIES[i % SERIES.length]));
  return map;
}

/** Folds anything past `max` slots into "Other" (never generate a 9th hue). */
export function foldOther<T extends { name: string }>(rows: T[], key: keyof T, max = 7): T[] {
  if (rows.length <= max) return rows;
  const head = rows.slice(0, max);
  const rest = rows.slice(max).reduce((s, r) => s + Number(r[key] || 0), 0);
  return [...head, { name: "Other", [key]: Math.round(rest * 100) / 100 } as T];
}

/** Fixed entity -> colour mapping for request statuses (8 categorical slots + neutral gray). */
export const STATUS_COLORS: Record<string, string> = {
  REQUESTED: SERIES[0],
  APPROVED: SERIES[6],
  SCHEDULED: SERIES[2],
  COLLECTED: SERIES[4],
  AWAITING_PAYMENT: SERIES[3],
  PAID: SERIES[1],
  COMPLETED: SERIES[5],
  REJECTED: SERIES[7],
  CANCELLED: "#9ca3af",
};

/** Legend labels use the text colour; the coloured marker carries identity. */
const legendText = (value: string) => <span style={{ color: "#3f4f45" }}>{value}</span>;

const tooltipStyle = { borderRadius: 12, border: "1px solid #e2ece5", boxShadow: "0 8px 24px rgba(0,0,0,.08)", fontSize: 12 };

export function ChartCard({ title, subtitle, children, empty }: { title: string; subtitle?: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card-eco flex h-full flex-col p-5">
      <div className="mb-4">
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-base-content/60">{subtitle}</p>}
      </div>
      <div className="h-72 w-full min-w-0">
        {empty ? <div className="grid h-full place-items-center text-sm text-base-content/50">No data yet</div> : children}
      </div>
    </div>
  );
}

type Series = { key: string; name: string; color?: string };

export function SimpleBarChart({
  data,
  xKey,
  series,
  formatter,
  stacked = false,
  layout = "horizontal",
}: {
  data: Record<string, unknown>[];
  xKey: string;
  series: Series[];
  formatter?: (v: number) => string;
  stacked?: boolean;
  layout?: "horizontal" | "vertical";
}) {
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ top: 4, right: 12, left: vertical ? 12 : -8, bottom: 0 }} barGap={2} barCategoryGap="28%">
        <CartesianGrid stroke={GRID} vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} tickFormatter={formatter} />
            <YAxis type="category" dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} width={100} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS} axisLine={false} tickLine={false} tickFormatter={formatter} allowDecimals={false} />
          </>
        )}
        <Tooltip cursor={{ fill: "rgba(21,128,61,.06)" }} contentStyle={tooltipStyle} formatter={(v) => (formatter ? formatter(Number(v)) : String(v))} />
        {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendText} />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color || SERIES[i]}
            stackId={stacked ? "a" : undefined}
            radius={stacked ? (i === series.length - 1 ? (vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]) : [0, 0, 0, 0]) : vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            stroke="#fff"
            strokeWidth={stacked ? 2 : 0}
            maxBarSize={36}
          >
            {/* Per-bar colour when a row carries its own fill (e.g. status colours) */}
            {series.length === 1 && data.some((r) => typeof r.fill === "string") &&
              data.map((r, j) => <Cell key={j} fill={(r.fill as string) || s.color || SERIES[i]} />)}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SimpleAreaChart({ data, xKey, series, formatter }: { data: Record<string, unknown>[]; xKey: string; series: Series[]; formatter?: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 12, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color || SERIES[i]} stopOpacity={0.25} />
              <stop offset="100%" stopColor={s.color || SERIES[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} tickFormatter={formatter} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => (formatter ? formatter(Number(v)) : String(v))} />
        {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendText} />}
        {series.map((s, i) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color || SERIES[i]} strokeWidth={2} fill={`url(#g-${s.key})`} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ data, formatter, colors }: { data: { name: string; value: number }[]; formatter?: (v: number) => string; colors?: Record<string, string> }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={1} stroke="#fff" strokeWidth={2}>
          {data.map((d, i) => (
            <Cell key={d.name} fill={colors?.[d.name] || SERIES[i % SERIES.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, n) => [`${formatter ? formatter(Number(v)) : v} (${total ? Math.round((Number(v) / total) * 100) : 0}%)`, n]}
        />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** "2026-03" -> "Mar 26" */
export const monthLabel = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
};

"use client";

export default function Pagination({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return total !== undefined ? <p className="mt-4 text-sm text-base-content/60">{total} record(s)</p> : null;
  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      {total !== undefined && <p className="text-sm text-base-content/60">{total} record(s)</p>}
      <div className="join">
        <button className="btn join-item btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          «
        </button>
        {pages.map((p, i) =>
          p === "…" ? (
            <button key={`e${i}`} className="btn join-item btn-sm btn-disabled">…</button>
          ) : (
            <button key={p} className={`btn join-item btn-sm ${p === page ? "btn-primary" : ""}`} onClick={() => onChange(p)}>
              {p}
            </button>
          )
        )}
        <button className="btn join-item btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          »
        </button>
      </div>
    </div>
  );
}

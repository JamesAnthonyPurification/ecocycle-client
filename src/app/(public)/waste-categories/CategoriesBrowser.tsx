"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LuCheck, LuSearch, LuRecycle, LuTrash2 } from "react-icons/lu";
import type { Category } from "@/lib/types";
import { money } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";

export default function CategoriesBrowser({ categories }: { categories: Category[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");

  const selectedId = params.get("category");
  const selected = selectedId ? categories.find((c) => c._id === selectedId) || null : null;

  const filtered = useMemo(
    () => categories.filter((c) => `${c.name} ${c.description} ${c.examples?.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
    [categories, q]
  );

  const open = (c: Category) => router.replace(`/waste-categories?category=${c._id}`, { scroll: false });
  const close = () => router.replace("/waste-categories", { scroll: false });

  return (
    <>
      <label className="input mb-8 w-full max-w-md">
        <LuSearch className="opacity-50" />
        <input type="search" placeholder="Search e.g. bottles, phones, cardboard…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      {filtered.length === 0 ? (
        <EmptyState title="No categories found" message={categories.length ? "Try a different search term." : "No active categories are available right now."} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <article key={c._id} className="card-eco flex h-full flex-col overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} className="h-48 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-semibold">{c.name}</h2>
                  <span className="badge badge-primary badge-soft shrink-0">{money(c.pricePerKg)}/kg</span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-base-content/70">{c.description}</p>
                {c.examples?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.examples.slice(0, 4).map((e) => (
                      <span key={e} className="badge badge-ghost badge-sm">
                        {e}
                      </span>
                    ))}
                    {c.examples.length > 4 && <span className="badge badge-ghost badge-sm">+{c.examples.length - 4}</span>}
                  </div>
                )}
                <div className="mt-auto flex gap-2 pt-5">
                  <button className="btn btn-outline btn-sm flex-1" onClick={() => open(c)}>
                    Details
                  </button>
                  <Link href={`/dashboard/request-pickup?category=${c._id}`} className="btn btn-primary btn-sm flex-1">
                    Request Pickup
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={close} title={selected?.name} wide>
        {selected && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.image} alt={selected.name} className="h-56 w-full rounded-xl object-cover md:h-full" />
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-primary">{money(selected.pricePerKg)} per kg</span>
                {selected.recyclable ? (
                  <span className="badge badge-success badge-soft">
                    <LuRecycle /> Recyclable
                  </span>
                ) : (
                  <span className="badge badge-ghost">
                    <LuTrash2 /> Responsible disposal
                  </span>
                )}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-base-content/75">{selected.description}</p>
              <h4 className="mt-5 font-semibold">Accepted examples</h4>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
                {(selected.examples?.length ? selected.examples : ["See description"]).map((e) => (
                  <li key={e} className="flex items-center gap-2">
                    <LuCheck className="text-primary" /> {e}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg bg-base-200 p-3 text-xs text-base-content/70">
                Example: 10 kg of {selected.name.toLowerCase()} ≈ {money(10 * selected.pricePerKg)} estimated fee. The final fee uses the actual weight collected.
              </p>
              <Link href={`/dashboard/request-pickup?category=${selected._id}`} className="btn btn-primary mt-5 w-full">
                Request Pickup
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

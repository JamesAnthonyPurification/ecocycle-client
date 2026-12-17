"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { z } from "zod";
import { LuArrowLeft, LuArrowRight, LuCheck, LuCircleCheckBig, LuSend } from "react-icons/lu";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Area, Category, CollectionRequest, AppUser } from "@/lib/types";
import { TIME_SLOTS, cn, fmtDate, kg, money, todayISO } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import ImageUpload from "@/components/ui/ImageUpload";
import { PageSkeleton } from "@/components/ui/Skeletons";

type ItemState = { estimatedWeight: string; description: string; wasteImage: string };
type Pickup = { address: string; area: string; preferredDate: string; timeSlot: string; instructions: string };

const STEPS = ["Categories", "Quantity", "Pickup", "Review"];

const weightSchema = z.coerce.number({ message: "Enter a weight" }).min(0.5, "Minimum 0.5 kg").max(5000, "Maximum 5000 kg");
const pickupSchema = z.object({
  address: z.string().trim().min(5, "Enter the full pickup address"),
  area: z.string().min(1, "Select a service area"),
  preferredDate: z.string().min(1, "Choose a date").refine((d) => d >= todayISO(), "Date cannot be in the past"),
  timeSlot: z.string().min(1, "Choose a time slot"),
  instructions: z.string().max(500, "Max 500 characters"),
});

async function publicGet<T>(path: string) {
  const res = await api<{ data: T }>(path, { auth: false });
  return res.data;
}

export default function RequestPickupForm() {
  const params = useSearchParams();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { data: me } = useApi<{ data: AppUser }>("/api/users/me");

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [items, setItems] = useState<Record<string, ItemState>>({});
  const [pickup, setPickup] = useState<Pickup>({ address: "", area: "", preferredDate: "", timeSlot: "", instructions: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CollectionRequest | null>(null);

  useEffect(() => {
    Promise.all([publicGet<Category[]>("/api/public/categories"), publicGet<Area[]>("/api/public/areas")])
      .then(([c, a]) => {
        setCategories(c);
        setAreas(a);
        const pre = params.get("category");
        if (pre && c.some((x) => x._id === pre)) toggle(pre);
      })
      .catch((e) => setLoadError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prefill the pickup address from the profile once it loads
  const [prefilled, setPrefilled] = useState(false);
  if (!prefilled && me?.data) {
    setPrefilled(true);
    if (me.data.address && !pickup.address) setPickup({ ...pickup, address: me.data.address });
  }

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    setItems((it) => (it[id] ? it : { ...it, [id]: { estimatedWeight: "", description: "", wasteImage: "" } }));
  }

  const catMap = useMemo(() => Object.fromEntries((categories || []).map((c) => [c._id, c])), [categories]);
  const lines = selected.map((id) => {
    const c = catMap[id];
    const w = Number(items[id]?.estimatedWeight) || 0;
    return { id, name: c?.name, price: c?.pricePerKg || 0, weight: w, amount: Math.round(w * (c?.pricePerKg || 0) * 100) / 100 };
  });
  const estimatedFee = Math.round(lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  const area = areas.find((a) => a._id === pickup.area);

  function validate(current: number) {
    const e: Record<string, string> = {};
    if (current === 0 && selected.length === 0) e.categories = "Select at least one waste category";
    if (current === 1) {
      selected.forEach((id) => {
        const r = weightSchema.safeParse(items[id]?.estimatedWeight);
        if (!r.success) e[`w-${id}`] = r.error.issues[0].message;
        if ((items[id]?.description || "").length > 300) e[`d-${id}`] = "Max 300 characters";
      });
    }
    if (current === 2) {
      const r = pickupSchema.safeParse(pickup);
      if (!r.success) r.error.issues.forEach((i) => (e[String(i.path[0])] = i.message));
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const next = () => validate(step) && setStep((s) => Math.min(3, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  async function submit() {
    if (![0, 1, 2].every((s) => validate(s))) return toast.error("Please review the form for errors");
    setSubmitting(true);
    try {
      const res = await api<{ data: CollectionRequest; message: string }>("/api/requests", {
        method: "POST",
        body: {
          items: selected.map((id) => ({
            category: id,
            estimatedWeight: Number(items[id].estimatedWeight),
            description: items[id].description,
            wasteImage: items[id].wasteImage,
          })),
          pickup: { ...pickup, preferredDate: pickup.preferredDate },
        },
      });
      setCreated(res.data);
      toast.success(res.message);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) return <div className="alert alert-error">{loadError}</div>;
  if (!categories) return <PageSkeleton />;

  if (created) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-success/15 text-success">
          <LuCircleCheckBig size={42} />
        </motion.div>
        <h1 className="mt-6 text-3xl font-bold">Request submitted!</h1>
        <p className="mt-2 text-base-content/70">
          Your request <span className="font-semibold text-base-content">{created.requestNumber}</span> has been received and is now awaiting admin approval.
          We&apos;ll notify you when an operator is assigned.
        </p>
        <div className="card-eco mt-6 p-5 text-left text-sm">
          <p className="flex justify-between"><span className="text-base-content/60">Status</span> <span className="badge badge-info badge-soft">Requested</span></p>
          <p className="mt-2 flex justify-between"><span className="text-base-content/60">Payment</span> <span>Unpaid (pay after collection)</span></p>
          <p className="mt-2 flex justify-between"><span className="text-base-content/60">Estimated fee</span> <span className="font-semibold">{money(created.estimatedFee)}</span></p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/dashboard/requests/${created._id}`} className="btn btn-primary">Track request</Link>
          <button
            className="btn btn-outline"
            onClick={() => {
              setCreated(null);
              setSelected([]);
              setItems({});
              setStep(0);
            }}
          >
            New request
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Request a waste pickup" subtitle="Tell us what you have and when to collect it. You'll pay only after collection." />

      <ul className="steps steps-horizontal mb-8 w-full">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("step text-xs sm:text-sm", i <= step && "step-primary")}>
            {s}
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="card-eco p-5 sm:p-6">
              {step === 0 && (
                <>
                  <h2 className="text-lg font-semibold">1. Select waste categories</h2>
                  <p className="mb-5 text-sm text-base-content/60">You can choose several categories in one request.</p>
                  {categories.length === 0 && <p className="text-sm text-base-content/60">No active categories are available right now.</p>}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((c) => {
                      const on = selected.includes(c._id);
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => toggle(c._id)}
                          className={cn("flex items-center gap-3 rounded-xl border-2 p-3 text-left transition", on ? "border-primary bg-primary/5" : "border-base-300 hover:border-primary/40")}
                          aria-pressed={on}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">{c.name}</p>
                            <p className="text-sm text-primary">{money(c.pricePerKg)}/kg</p>
                            <p className="truncate text-xs text-base-content/60">{c.examples?.slice(0, 3).join(", ")}</p>
                          </div>
                          <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2", on ? "border-primary bg-primary text-primary-content" : "border-base-300")}>
                            {on && <LuCheck size={14} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.categories && <p className="mt-3 text-sm text-error">{errors.categories}</p>}
                </>
              )}

              {step === 1 && (
                <>
                  <h2 className="text-lg font-semibold">2. Estimated quantity</h2>
                  <p className="mb-5 text-sm text-base-content/60">Estimates are for planning only — the operator records the actual weight at pickup.</p>
                  <div className="space-y-4">
                    {selected.map((id) => (
                      <div key={id} className="rounded-xl border border-base-300 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="font-semibold">{catMap[id]?.name}</p>
                          <span className="text-sm text-base-content/60">{money(catMap[id]?.pricePerKg)}/kg</span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <fieldset className="fieldset">
                            <legend className="fieldset-legend">Estimated weight (kg) *</legend>
                            <input
                              type="number"
                              min={0.5}
                              step={0.5}
                              className={cn("input w-full", errors[`w-${id}`] && "input-error")}
                              value={items[id]?.estimatedWeight}
                              onChange={(e) => setItems((it) => ({ ...it, [id]: { ...it[id], estimatedWeight: e.target.value } }))}
                              placeholder="e.g. 5"
                            />
                            {errors[`w-${id}`] && <p className="text-xs text-error">{errors[`w-${id}`]}</p>}
                          </fieldset>
                          <fieldset className="fieldset">
                            <legend className="fieldset-legend">Description (optional)</legend>
                            <input
                              className={cn("input w-full", errors[`d-${id}`] && "input-error")}
                              value={items[id]?.description}
                              maxLength={300}
                              onChange={(e) => setItems((it) => ({ ...it, [id]: { ...it[id], description: e.target.value } }))}
                              placeholder="e.g. 2 bags of bottles"
                            />
                          </fieldset>
                        </div>
                        <div className="mt-3">
                          <ImageUpload compact folder="waste" label="Add waste photo" value={items[id]?.wasteImage} onChange={(url) => setItems((it) => ({ ...it, [id]: { ...it[id], wasteImage: url } }))} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-lg font-semibold">3. Pickup information</h2>
                  <p className="mb-5 text-sm text-base-content/60">We currently collect only from the active service areas listed below.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <fieldset className="fieldset sm:col-span-2">
                      <legend className="fieldset-legend">Pickup address *</legend>
                      <input className={cn("input w-full", errors.address && "input-error")} value={pickup.address} onChange={(e) => setPickup({ ...pickup, address: e.target.value })} placeholder="House, road, block" />
                      {errors.address && <p className="text-xs text-error">{errors.address}</p>}
                    </fieldset>
                    <fieldset className="fieldset">
                      <legend className="fieldset-legend">City / area *</legend>
                      <select className={cn("select w-full", errors.area && "select-error")} value={pickup.area} onChange={(e) => setPickup({ ...pickup, area: e.target.value })}>
                        <option value="">Select service area</option>
                        {areas.map((a) => (
                          <option key={a._id} value={a._id}>
                            {a.name}, {a.city}
                          </option>
                        ))}
                      </select>
                      {errors.area && <p className="text-xs text-error">{errors.area}</p>}
                      {areas.length === 0 && <p className="text-xs text-warning">No active service areas available yet.</p>}
                    </fieldset>
                    <fieldset className="fieldset">
                      <legend className="fieldset-legend">Preferred pickup date *</legend>
                      <input type="date" min={todayISO()} className={cn("input w-full", errors.preferredDate && "input-error")} value={pickup.preferredDate} onChange={(e) => setPickup({ ...pickup, preferredDate: e.target.value })} />
                      {errors.preferredDate && <p className="text-xs text-error">{errors.preferredDate}</p>}
                    </fieldset>
                    <fieldset className="fieldset sm:col-span-2">
                      <legend className="fieldset-legend">Preferred time slot *</legend>
                      <div className="flex flex-wrap gap-2">
                        {TIME_SLOTS.map((t) => (
                          <button key={t} type="button" onClick={() => setPickup({ ...pickup, timeSlot: t })} className={cn("btn btn-sm", pickup.timeSlot === t ? "btn-primary" : "btn-outline")}>
                            {t}
                          </button>
                        ))}
                      </div>
                      {errors.timeSlot && <p className="text-xs text-error">{errors.timeSlot}</p>}
                    </fieldset>
                    <fieldset className="fieldset sm:col-span-2">
                      <legend className="fieldset-legend">Additional instructions (optional)</legend>
                      <textarea className="textarea w-full" rows={3} maxLength={500} value={pickup.instructions} onChange={(e) => setPickup({ ...pickup, instructions: e.target.value })} placeholder="Gate code, floor, best contact time…" />
                      {errors.instructions && <p className="text-xs text-error">{errors.instructions}</p>}
                    </fieldset>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-lg font-semibold">4. Review your request</h2>
                  <p className="mb-5 text-sm text-base-content/60">Estimated fee uses the current price per kg. Final fee = actual weight × the same saved price.</p>
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th className="text-right">Est. quantity</th>
                          <th className="text-right">Unit price</th>
                          <th className="text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lines.map((l) => (
                          <tr key={l.id}>
                            <td className="font-medium">{l.name}</td>
                            <td className="text-right">{kg(l.weight)}</td>
                            <td className="text-right">{money(l.price)}/kg</td>
                            <td className="text-right">{money(l.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th colSpan={3}>Estimated collection fee</th>
                          <th className="text-right text-base text-primary">{money(estimatedFee)}</th>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div className="mt-5 grid gap-3 rounded-xl bg-base-200 p-4 text-sm sm:grid-cols-2">
                    <p><span className="text-base-content/60">Address:</span> {pickup.address}</p>
                    <p><span className="text-base-content/60">Area:</span> {area ? `${area.name}, ${area.city}` : "—"}</p>
                    <p><span className="text-base-content/60">Preferred date:</span> {fmtDate(pickup.preferredDate)}</p>
                    <p><span className="text-base-content/60">Time slot:</span> {pickup.timeSlot}</p>
                    {pickup.instructions && <p className="sm:col-span-2"><span className="text-base-content/60">Instructions:</span> {pickup.instructions}</p>}
                  </div>
                </>
              )}

              <div className="mt-6 flex justify-between gap-3">
                <button type="button" className="btn btn-ghost" onClick={back} disabled={step === 0 || submitting}>
                  <LuArrowLeft /> Back
                </button>
                {step < 3 ? (
                  <button type="button" className="btn btn-primary" onClick={next}>
                    Continue <LuArrowRight />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={submit} disabled={submitting}>
                    {submitting ? <span className="loading loading-spinner loading-sm" /> : <LuSend />} Submit request
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="card-eco h-fit p-5 lg:sticky lg:top-24">
          <h3 className="font-semibold">Summary</h3>
          {selected.length === 0 ? (
            <p className="mt-3 text-sm text-base-content/60">No categories selected yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-2">
                  <span>
                    {l.name} <span className="text-base-content/50">{l.weight ? `· ${kg(l.weight)}` : ""}</span>
                  </span>
                  <span>{money(l.amount)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="divider my-3" />
          <p className="flex justify-between font-semibold">
            <span>Estimated fee</span> <span className="text-primary">{money(estimatedFee)}</span>
          </p>
          <p className="mt-2 text-xs text-base-content/50">No payment now. You pay the final weight-based fee after collection.</p>
        </aside>
      </div>
    </>
  );
}

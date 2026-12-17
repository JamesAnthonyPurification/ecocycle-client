"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { LuPlus, LuPencil, LuTrash2, LuEye, LuSearch, LuPower } from "react-icons/lu";
import { api } from "@/lib/api";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { Category, Paginated } from "@/lib/types";
import { fmtDate, money } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ImageUpload from "@/components/ui/ImageUpload";
import { TableSkeleton } from "@/components/ui/Skeletons";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(600),
  image: z.string().url("Category image is required"),
  pricePerKg: z.coerce.number({ message: "Enter a price" }).min(0, "Price cannot be negative").max(100000),
  examples: z.string().max(500).optional(),
  recyclable: z.boolean(),
  isActive: z.boolean(),
});
type FormIn = z.input<typeof schema>;
type Values = z.output<typeof schema>;

function CategoryForm({ initial, onDone }: { initial?: Category | null; onDone: () => void }) {
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormIn, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name || "",
      description: initial?.description || "",
      image: initial?.image || "",
      pricePerKg: initial?.pricePerKg ?? "",
      examples: initial?.examples?.join(", ") || "",
      recyclable: initial?.recyclable ?? true,
      isActive: initial?.isActive ?? true,
    },
  });

  async function onSubmit(v: Values) {
    const body = { ...v, examples: (v.examples || "").split(",").map((e) => e.trim()).filter(Boolean) };
    try {
      const res = await api<{ message: string }>(initial ? `/api/categories/${initial._id}` : "/api/categories", { method: initial ? "PATCH" : "POST", body });
      toast.success(res.message);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      <div>
        <p className="mb-2 text-sm font-medium">Category image *</p>
        <ImageUpload required folder="categories" value={watch("image")} onChange={(url) => setValue("image", url, { shouldValidate: true })} />
        {errors.image && <p className="mt-1 text-xs text-error">{errors.image.message}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Category name *</legend>
          <input className={`input w-full ${errors.name ? "input-error" : ""}`} {...register("name")} placeholder="e.g. Plastic" />
          {errors.name && <p className="text-xs text-error">{errors.name.message}</p>}
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Price per kg (৳) *</legend>
          <input type="number" step="0.5" min={0} className={`input w-full ${errors.pricePerKg ? "input-error" : ""}`} {...register("pricePerKg")} />
          {errors.pricePerKg && <p className="text-xs text-error">{errors.pricePerKg.message}</p>}
        </fieldset>
      </div>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Description *</legend>
        <textarea className={`textarea w-full ${errors.description ? "textarea-error" : ""}`} rows={3} {...register("description")} />
        {errors.description && <p className="text-xs text-error">{errors.description.message}</p>}
      </fieldset>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Accepted examples (comma separated)</legend>
        <input className="input w-full" {...register("examples")} placeholder="PET bottles, food containers, …" />
      </fieldset>
      <div className="flex flex-wrap gap-6">
        <label className="label cursor-pointer gap-2">
          <input type="checkbox" className="toggle toggle-success" {...register("recyclable")} /> Recyclable
        </label>
        <label className="label cursor-pointer gap-2">
          <input type="checkbox" className="toggle toggle-primary" {...register("isActive")} /> Active (visible to customers)
        </label>
      </div>
      {initial && <p className="text-xs text-base-content/60">Price changes apply to new requests only — existing requests keep their saved unit price.</p>}
      <div className="modal-action">
        <button className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          {initial ? "Save changes" : "Create category"}
        </button>
      </div>
    </form>
  );
}

export default function AdminCategoriesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("name:asc");
  const [searchRaw, setSearch] = useState("");
  const search = useDebounced(searchRaw);
  const { data, loading, error, reload } = useApi<Paginated<Category>>(`/api/categories${qs({ page, limit: 10, status, sort, search })}`);
  const [editing, setEditing] = useState<Category | null | undefined>(undefined); // undefined = closed, null = create
  const [viewing, setViewing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggleActive(c: Category) {
    try {
      await api(`/api/categories/${c._id}`, { method: "PATCH", body: { isActive: !c.isActive } });
      toast.success(`${c.name} ${c.isActive ? "deactivated" : "activated"}`);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/api/categories/${deleting._id}`, { method: "DELETE" });
      toast.success("Category deleted");
      setDeleting(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Waste categories" subtitle="Categories power the public site, services page and customer requests." action={<button className="btn btn-primary" onClick={() => setEditing(null)}><LuPlus /> Add category</button>} />
      <div className="card-eco mb-4 flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <label className="input w-full md:max-w-sm">
          <LuSearch className="opacity-50" />
          <input type="search" placeholder="Search categories…" value={searchRaw} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row md:justify-end">
          <select className="select w-full md:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="select w-full md:w-44" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="name:asc">Name A–Z</option>
            <option value="name:desc">Name Z–A</option>
            <option value="pricePerKg:desc">Price high → low</option>
            <option value="pricePerKg:asc">Price low → high</option>
            <option value="createdAt:desc">Newest</option>
          </select>
        </div>
      </div>

      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No categories" message="Create your first waste category." action={<button className="btn btn-primary btn-sm" onClick={() => setEditing(null)}>Add category</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Price / kg</th>
                  <th>Type</th>
                  <th>Used in</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((c) => (
                  <tr key={c._id} className="hover:bg-base-200/60">
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                        <div>
                          <p className="font-semibold">{c.name}</p>
                          <p className="max-w-xs truncate text-xs text-base-content/60">{c.description}</p>
                        </div>
                      </div>
                    </td>
                    <td>{money(c.pricePerKg)}</td>
                    <td>{c.recyclable ? <span className="badge badge-success badge-soft badge-sm">Recyclable</span> : <span className="badge badge-ghost badge-sm">Disposal</span>}</td>
                    <td>{c.usageCount || 0} request(s)</td>
                    <td><StatusBadge status={c.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => setViewing(c)} aria-label="View"><LuEye /></button>
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => setEditing(c)} aria-label="Edit"><LuPencil /></button>
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => toggleActive(c)} aria-label={c.isActive ? "Deactivate" : "Activate"} title={c.isActive ? "Deactivate" : "Activate"}><LuPower /></button>
                        <button
                          className="btn btn-ghost btn-sm btn-square text-error"
                          onClick={() => (c.usageCount ? toast.error("Used in collection records — deactivate it instead.") : setDeleting(c))}
                          aria-label="Delete"
                          title={c.usageCount ? "Used in records: deactivate instead" : "Delete"}
                        >
                          <LuTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pagination page={page} totalPages={data.meta.totalPages} total={data.meta.total} onChange={setPage} />}

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? `Edit ${editing.name}` : "New waste category"} wide>
        <CategoryForm key={editing?._id || "new"} initial={editing} onDone={() => { setEditing(undefined); reload(); }} />
      </Modal>

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name}>
        {viewing && (
          <div className="space-y-3 text-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={viewing.image} alt={viewing.name} className="h-48 w-full rounded-xl object-cover" />
            <p>{viewing.description}</p>
            <p><span className="text-base-content/60">Price:</span> {money(viewing.pricePerKg)}/kg</p>
            <p><span className="text-base-content/60">Examples:</span> {viewing.examples?.join(", ") || "—"}</p>
            <p><span className="text-base-content/60">Status:</span> <StatusBadge status={viewing.isActive ? "ACTIVE" : "INACTIVE"} /></p>
            <p><span className="text-base-content/60">Used in:</span> {viewing.usageCount || 0} request(s)</p>
            <p><span className="text-base-content/60">Created:</span> {fmtDate(viewing.createdAt)}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} danger title={`Delete "${deleting?.name}"?`} message="This permanently removes the category. This cannot be undone." confirmText="Delete" loading={busy} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}

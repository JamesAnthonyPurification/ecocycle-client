"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { LuPlus, LuPencil, LuTrash2, LuEye, LuSearch, LuPower } from "react-icons/lu";
import { api } from "@/lib/api";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { AppUser, Paginated } from "@/lib/types";
import { fmtDate, kg } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ImageUpload from "@/components/ui/ImageUpload";
import { TableSkeleton } from "@/components/ui/Skeletons";
import { Avatar } from "@/components/layout/UserMenu";

const phone = z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number");
const createSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Enter a valid email"),
  phone,
  password: z.string().min(8, "Temporary password must be at least 8 characters").max(64),
  image: z.string().optional(),
});
const editSchema = z.object({ name: z.string().trim().min(2, "Full name is required").max(80), phone, image: z.string().optional() });
type CreateValues = z.infer<typeof createSchema>;

function OperatorForm({ initial, onDone }: { initial: AppUser | null; onDone: () => void }) {
  const isEdit = Boolean(initial);
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<CreateValues>({
    resolver: zodResolver((isEdit ? editSchema : createSchema) as typeof createSchema),
    defaultValues: { name: initial?.name || "", email: initial?.email || "", phone: initial?.phone || "", password: "", image: initial?.image || "" },
  });

  async function onSubmit(v: CreateValues) {
    try {
      const body = isEdit ? { name: v.name, phone: v.phone, image: v.image } : v;
      const res = await api<{ message: string }>(isEdit ? `/api/operators/${initial!._id}` : "/api/operators", { method: isEdit ? "PATCH" : "POST", body });
      toast.success(res.message);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      <ImageUpload folder="profiles" label="Profile photo" value={watch("image")} onChange={(u) => setValue("image", u)} />
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Full name *</legend>
        <input className={`input w-full ${errors.name ? "input-error" : ""}`} {...register("name")} />
        {errors.name && <p className="text-xs text-error">{errors.name.message}</p>}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Email *</legend>
          <input type="email" disabled={isEdit} className={`input w-full ${errors.email ? "input-error" : ""}`} {...register("email")} />
          {errors.email && <p className="text-xs text-error">{errors.email.message}</p>}
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Phone number *</legend>
          <input className={`input w-full ${errors.phone ? "input-error" : ""}`} {...register("phone")} />
          {errors.phone && <p className="text-xs text-error">{errors.phone.message}</p>}
        </fieldset>
      </div>
      {!isEdit && (
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Temporary password *</legend>
          <input type="text" autoComplete="off" className={`input w-full ${errors.password ? "input-error" : ""}`} {...register("password")} placeholder="Share securely with the operator" />
          {errors.password && <p className="text-xs text-error">{errors.password.message}</p>}
        </fieldset>
      )}
      <div className="modal-action">
        <button className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          {isEdit ? "Save changes" : "Create operator"}
        </button>
      </div>
    </form>
  );
}

export default function AdminOperatorsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [searchRaw, setSearch] = useState("");
  const search = useDebounced(searchRaw);
  const { data, loading, error, reload } = useApi<Paginated<AppUser>>(`/api/operators${qs({ page, limit: 10, status, sort, search })}`);
  const [editing, setEditing] = useState<AppUser | null | undefined>(undefined);
  const [toggling, setToggling] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState<AppUser | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!toggling) return;
    setBusy(true);
    try {
      await api(`/api/operators/${toggling._id}`, { method: "PATCH", body: { isActive: !toggling.isActive } });
      toast.success(`Operator ${toggling.isActive ? "deactivated" : "activated"}`);
      setToggling(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/api/operators/${deleting._id}`, { method: "DELETE" });
      toast.success("Operator deleted");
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
      <PageHeader title="Operators" subtitle="Only admins can create operator accounts." action={<button className="btn btn-primary" onClick={() => setEditing(null)}><LuPlus /> Add operator</button>} />
      <div className="card-eco mb-4 flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <label className="input w-full md:max-w-sm">
          <LuSearch className="opacity-50" />
          <input type="search" placeholder="Name, email or phone…" value={searchRaw} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row md:justify-end">
          <select className="select w-full md:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="select w-full md:w-40" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="createdAt:desc">Newest</option>
            <option value="createdAt:asc">Oldest</option>
            <option value="name:asc">Name A–Z</option>
          </select>
        </div>
      </div>
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title="No operators" message="Create an operator account to start assigning pickups." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Operator</th>
                  <th>Phone</th>
                  <th>Assigned</th>
                  <th>Completed</th>
                  <th>Collected</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((o) => (
                  <tr key={o._id} className="hover:bg-base-200/60">
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar user={{ name: o.name, email: o.email, image: o.image }} />
                        <div>
                          <p className="font-semibold">{o.name}</p>
                          <p className="text-xs text-base-content/60">{o.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{o.phone || "—"}</td>
                    <td>{o.stats?.assigned ?? 0}</td>
                    <td>{o.stats?.completed ?? 0}</td>
                    <td>{kg(o.stats?.collectedKg ?? 0)}</td>
                    <td className="whitespace-nowrap">{fmtDate(o.createdAt)}</td>
                    <td><StatusBadge status={o.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/operators/${o._id}`} className="btn btn-ghost btn-sm btn-square" aria-label="View"><LuEye /></Link>
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => setEditing(o)} aria-label="Edit"><LuPencil /></button>
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => setToggling(o)} aria-label="Toggle status" title={o.isActive ? "Deactivate" : "Activate"}><LuPower /></button>
                        <button
                          className="btn btn-ghost btn-sm btn-square text-error"
                          onClick={() => (o.stats?.assigned ? toast.error("Operator has collection records — deactivate instead.") : setDeleting(o))}
                          aria-label="Delete"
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

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? "Edit operator" : "Create operator account"}>
        <OperatorForm key={editing?._id || "new"} initial={editing || null} onDone={() => { setEditing(undefined); reload(); }} />
      </Modal>
      <ConfirmDialog
        open={Boolean(toggling)}
        danger={toggling?.isActive}
        title={toggling?.isActive ? `Deactivate ${toggling?.name}?` : `Activate ${toggling?.name}?`}
        message={toggling?.isActive ? "They will be signed out and unable to log in or receive new assignments." : "They will be able to log in and receive assignments again."}
        confirmText={toggling?.isActive ? "Deactivate" : "Activate"}
        loading={busy}
        onConfirm={toggle}
        onClose={() => setToggling(null)}
      />
      <ConfirmDialog open={Boolean(deleting)} danger title={`Delete ${deleting?.name}?`} message="The account will be permanently removed." confirmText="Delete" loading={busy} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}

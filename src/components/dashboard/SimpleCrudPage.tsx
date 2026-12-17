"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { LuPlus, LuPencil, LuTrash2, LuSearch, LuPower } from "react-icons/lu";
import { api } from "@/lib/api";
import { qs, useApi, useDebounced } from "@/lib/useApi";
import type { Paginated } from "@/lib/types";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeletons";

export type Field = { name: string; label: string; required?: boolean; min?: number; max?: number; textarea?: boolean; placeholder?: string };
type Row = { _id: string; isActive: boolean; usageCount?: number; [k: string]: unknown };

/** Generic CRUD page for simple admin collections (service areas, recycling centers). */
export default function SimpleCrudPage({
  title,
  subtitle,
  endpoint,
  entity,
  fields,
  columns,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  entity: string;
  fields: Field[];
  columns: { key: string; label: string; render?: (r: Row) => React.ReactNode }[];
}) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [searchRaw, setSearch] = useState("");
  const search = useDebounced(searchRaw);
  const { data, loading, error, reload } = useApi<Paginated<Row>>(`${endpoint}${qs({ page, limit: 10, status, search })}`);
  const [editing, setEditing] = useState<Row | null | undefined>(undefined);
  const [form, setForm] = useState<Record<string, string | boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Row | null>(null);

  function openForm(row: Row | null) {
    setEditing(row);
    setErrors({});
    setForm(Object.fromEntries([...fields.map((f) => [f.name, String(row?.[f.name] ?? "")]), ["isActive", row ? row.isActive : true]]));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    fields.forEach((f) => {
      const v = String(form[f.name] || "").trim();
      if (f.required && v.length < (f.min || 2)) errs[f.name] = `${f.label} must be at least ${f.min || 2} characters`;
      if (f.max && v.length > f.max) errs[f.name] = `${f.label} must be at most ${f.max} characters`;
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
      const res = await api<{ message: string }>(editing ? `${endpoint}/${editing._id}` : endpoint, { method: editing ? "PATCH" : "POST", body });
      toast.success(res.message);
      setEditing(undefined);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(r: Row) {
    try {
      await api(`${endpoint}/${r._id}`, { method: "PATCH", body: { isActive: !r.isActive } });
      toast.success(`${entity} ${r.isActive ? "deactivated" : "activated"}`);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function remove() {
    if (!deleting) return;
    setSaving(true);
    try {
      await api(`${endpoint}/${deleting._id}`, { method: "DELETE" });
      toast.success(`${entity} deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} action={<button className="btn btn-primary" onClick={() => openForm(null)}><LuPlus /> Add {entity.toLowerCase()}</button>} />
      <div className="card-eco mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <label className="input w-full sm:max-w-sm">
          <LuSearch className="opacity-50" />
          <input type="search" placeholder="Search by name or city…" value={searchRaw} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
        <select className="select w-full sm:ml-auto sm:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="card-eco overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={columns.length + 2} />
        ) : error ? (
          <div className="alert alert-error m-4">{error}</div>
        ) : !data?.data.length ? (
          <EmptyState title={`No ${entity.toLowerCase()}s found`} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((r) => (
                  <tr key={r._id} className="hover:bg-base-200/60">
                    {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : String(r[c.key] ?? "—")}</td>)}
                    <td><StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => openForm(r)} aria-label="Edit"><LuPencil /></button>
                        <button className="btn btn-ghost btn-sm btn-square" onClick={() => toggle(r)} aria-label="Toggle active" title={r.isActive ? "Deactivate" : "Activate"}><LuPower /></button>
                        <button
                          className="btn btn-ghost btn-sm btn-square text-error"
                          onClick={() => (r.usageCount ? toast.error("In use by collection records — deactivate instead.") : setDeleting(r))}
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

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? `Edit ${entity.toLowerCase()}` : `New ${entity.toLowerCase()}`}>
        <form onSubmit={save} className="space-y-3" noValidate>
          {fields.map((f) => (
            <fieldset key={f.name} className="fieldset">
              <legend className="fieldset-legend">{f.label}{f.required ? " *" : ""}</legend>
              {f.textarea ? (
                <textarea className={`textarea w-full ${errors[f.name] ? "textarea-error" : ""}`} rows={3} placeholder={f.placeholder} value={String(form[f.name] ?? "")} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              ) : (
                <input className={`input w-full ${errors[f.name] ? "input-error" : ""}`} placeholder={f.placeholder} value={String(form[f.name] ?? "")} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              )}
              {errors[f.name] && <p className="text-xs text-error">{errors[f.name]}</p>}
            </fieldset>
          ))}
          <label className="label cursor-pointer gap-2">
            <input type="checkbox" className="toggle toggle-primary" checked={Boolean(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
          </label>
          <div className="modal-action">
            <button className="btn btn-primary" disabled={saving}>
              {saving && <span className="loading loading-spinner loading-sm" />} Save
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} danger title={`Delete this ${entity.toLowerCase()}?`} message="This cannot be undone." confirmText="Delete" loading={saving} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}

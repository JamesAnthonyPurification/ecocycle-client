"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { LuMail, LuShieldCheck, LuCalendar } from "react-icons/lu";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { AppUser } from "@/lib/types";
import { fmtDate, statusLabel } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import ImageUpload from "@/components/ui/ImageUpload";
import { Avatar } from "@/components/layout/UserMenu";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number"),
  address: z.string().trim().max(200, "Address is too long").optional(),
  image: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export default function ProfileView() {
  const router = useRouter();
  const { data, loading, error, setData } = useApi<{ data: AppUser }>("/api/users/me");
  const user = data?.data;
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting, isDirty } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) reset({ name: user.name || "", phone: user.phone || "", address: user.address || "", image: user.image || "" });
  }, [user, reset]);

  async function onSubmit(v: Values) {
    try {
      const res = await api<{ data: AppUser; message: string }>("/api/users/me", { method: "PATCH", body: v });
      setData({ data: res.data });
      toast.success("Profile updated");
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (loading)
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="skeleton h-72 rounded-2xl" />
        <div className="skeleton h-96 rounded-2xl lg:col-span-2" />
      </div>
    );
  if (error || !user) return <div className="alert alert-error">{error || "Could not load profile"}</div>;

  const image = watch("image");

  return (
    <>
      <PageHeader title="My Profile" subtitle="View and update your personal information." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-eco h-fit p-6 text-center">
          <div className="flex justify-center">
            <Avatar user={{ name: user.name, email: user.email, image: image || user.image }} size="w-24" />
          </div>
          <h2 className="mt-4 text-xl font-bold">{user.name}</h2>
          <span className="badge badge-primary badge-soft mt-2">{statusLabel(user.role)}</span>
          <div className="mt-6 space-y-2 text-left text-sm">
            <p className="flex items-center gap-2 text-base-content/70">
              <LuMail /> {user.email}
            </p>
            <p className="flex items-center gap-2 text-base-content/70">
              <LuShieldCheck /> Account {user.isActive === false ? "inactive" : "active"}
            </p>
            <p className="flex items-center gap-2 text-base-content/70">
              <LuCalendar /> Member since {fmtDate(user.createdAt)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card-eco space-y-4 p-6 lg:col-span-2" noValidate>
          <h3 className="font-semibold">Edit information</h3>
          <div>
            <p className="mb-2 text-sm font-medium">Profile photo</p>
            <ImageUpload value={image} folder="profiles" onChange={(url) => setValue("image", url, { shouldDirty: true })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Full name</legend>
              <input className={`input w-full ${errors.name ? "input-error" : ""}`} {...register("name")} />
              {errors.name && <p className="text-xs text-error">{errors.name.message}</p>}
            </fieldset>
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Phone number</legend>
              <input className={`input w-full ${errors.phone ? "input-error" : ""}`} {...register("phone")} />
              {errors.phone && <p className="text-xs text-error">{errors.phone.message}</p>}
            </fieldset>
          </div>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Email (cannot be changed)</legend>
            <input className="input w-full" value={user.email} disabled readOnly />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Default address</legend>
            <textarea className="textarea w-full" rows={2} placeholder="House, road, area" {...register("address")} />
            {errors.address && <p className="text-xs text-error">{errors.address.message}</p>}
          </fieldset>
          <div className="flex justify-end">
            <button className="btn btn-primary" disabled={isSubmitting || !isDirty}>
              {isSubmitting && <span className="loading loading-spinner loading-sm" />}
              Save changes
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

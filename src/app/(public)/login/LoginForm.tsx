"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { LuEye, LuEyeOff, LuLock, LuMail } from "react-icons/lu";
import { authClient, signIn } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { dashboardPath } from "@/lib/utils";
import GoogleButton from "@/components/auth/GoogleButton";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;

const DEMO = [
  { label: "Customer", email: "customer@ecocycle.com", password: "EcoCustomer#2026Go" },
  { label: "Operator", email: "operator@ecocycle.com", password: "EcoOperator#2026Go" },
  { label: "Admin", email: "admin@ecocycle.com", password: "EcoAdmin#2026Go" },
];

/** Only allow same-site relative redirects. */
const safeRedirect = (r: string | null) => (r && r.startsWith("/") && !r.startsWith("//") ? r : null);

export default function LoginForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"));
  const [show, setShow] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (params.get("error")) toast.error("Sign-in failed or was cancelled. Please try again.");
  }, [params]);

  async function onSubmit(values: Values) {
    const { error } = await signIn.email({ email: values.email, password: values.password });
    if (error) {
      toast.error(error.status === 401 ? "Invalid email or password" : error.message || "Login failed");
      return;
    }
    clearTokenCache();
    const { data } = await authClient.getSession();
    const role = (data?.user as { role?: string } | undefined)?.role;
    toast.success(`Welcome back, ${data?.user.name?.split(" ")[0] || ""}!`);
    router.replace(redirectTo || dashboardPath(role));
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Email address</legend>
          <label className={`input w-full ${errors.email ? "input-error" : ""}`}>
            <LuMail className="opacity-50" />
            <input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
          </label>
          {errors.email && <p className="text-xs text-error">{errors.email.message}</p>}
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Password</legend>
          <label className={`input w-full ${errors.password ? "input-error" : ""}`}>
            <LuLock className="opacity-50" />
            <input type={show ? "text" : "password"} placeholder="••••••••" autoComplete="current-password" {...register("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="opacity-60">
              {show ? <LuEyeOff /> : <LuEye />}
            </button>
          </label>
          {errors.password && <p className="text-xs text-error">{errors.password.message}</p>}
        </fieldset>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          Log in
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="divider text-xs text-base-content/50">OR</div>
          <GoogleButton redirect={redirectTo} />
        </>
      )}

      <div className="rounded-xl border border-dashed border-base-300 p-3">
        <p className="mb-2 text-xs font-medium text-base-content/60">Demo accounts (click to fill)</p>
        <div className="flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <button
              key={d.label}
              type="button"
              className="btn btn-xs btn-soft btn-primary"
              onClick={() => {
                setValue("email", d.email, { shouldValidate: true });
                setValue("password", d.password, { shouldValidate: true });
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-sm text-base-content/70">
        New to EcoCycle?{" "}
        <Link href={`/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`} className="font-semibold text-primary">
          Create an account
        </Link>
      </p>
    </div>
  );
}

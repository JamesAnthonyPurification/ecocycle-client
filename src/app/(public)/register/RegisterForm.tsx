"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { LuEye, LuEyeOff, LuLock, LuMail, LuPhone, LuUser } from "react-icons/lu";
import { signUp } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import GoogleButton from "@/components/auth/GoogleButton";

const schema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
    phone: z.string().trim().regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number (e.g. 01712345678)"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64)
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });
type Values = z.infer<typeof schema>;

const safeRedirect = (r: string | null) => (r && r.startsWith("/") && !r.startsWith("//") ? r : null);

export default function RegisterForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"));
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit(v: Values) {
    // Public registration never sends a role: the server always creates a Customer.
    const { error } = await signUp.email({ name: v.name, email: v.email, password: v.password, phone: v.phone });
    if (error) {
      const msg = error.code === "USER_ALREADY_EXISTS" || error.status === 422 ? "An account with this email already exists" : error.message;
      toast.error(msg || "Registration failed");
      return;
    }
    clearTokenCache();
    toast.success("Account created! Welcome to EcoCycle 🌱");
    router.replace(redirectTo || "/dashboard");
    router.refresh();
  }

  const field = (name: keyof Values) => (errors[name] ? <p className="text-xs text-error">{errors[name]?.message}</p> : null);

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Full name</legend>
          <label className={`input w-full ${errors.name ? "input-error" : ""}`}>
            <LuUser className="opacity-50" />
            <input placeholder="Your full name" autoComplete="name" {...register("name")} />
          </label>
          {field("name")}
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Email address</legend>
            <label className={`input w-full ${errors.email ? "input-error" : ""}`}>
              <LuMail className="opacity-50" />
              <input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
            </label>
            {field("email")}
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Phone number</legend>
            <label className={`input w-full ${errors.phone ? "input-error" : ""}`}>
              <LuPhone className="opacity-50" />
              <input type="tel" placeholder="01712345678" autoComplete="tel" {...register("phone")} />
            </label>
            {field("phone")}
          </fieldset>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Password</legend>
            <label className={`input w-full ${errors.password ? "input-error" : ""}`}>
              <LuLock className="opacity-50" />
              <input type={show ? "text" : "password"} placeholder="Min 8 characters" autoComplete="new-password" {...register("password")} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label="Toggle password visibility" className="opacity-60">
                {show ? <LuEyeOff /> : <LuEye />}
              </button>
            </label>
            {field("password")}
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Confirm password</legend>
            <label className={`input w-full ${errors.confirm ? "input-error" : ""}`}>
              <LuLock className="opacity-50" />
              <input type={show ? "text" : "password"} placeholder="Repeat password" autoComplete="new-password" {...register("confirm")} />
            </label>
            {field("confirm")}
          </fieldset>
        </div>
        <button className="btn btn-primary mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          Create account
        </button>
        <p className="text-center text-xs text-base-content/50">
          By registering you agree to our <Link href="/terms" className="link">Terms</Link> and <Link href="/privacy" className="link">Privacy Policy</Link>.
        </p>
      </form>
      {googleEnabled && (
        <>
          <div className="divider text-xs text-base-content/50">OR</div>
          <GoogleButton redirect={redirectTo} />
        </>
      )}
      <p className="text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </div>
  );
}

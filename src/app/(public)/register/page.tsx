import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { getServerSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  const session = await getServerSession();
  if (session) redirect(dashboardPath((session.user as { role?: string }).role));
  // Show the Google button only when Google OAuth is configured on the server
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return (
    <AuthShell title="Create your account" subtitle="Register as a customer to request waste pickups in your area.">
      <Suspense fallback={<div className="skeleton h-96 w-full" />}>
        <RegisterForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}

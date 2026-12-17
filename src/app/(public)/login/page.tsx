import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { getServerSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  const session = await getServerSession();
  if (session) redirect(dashboardPath((session.user as { role?: string }).role));
  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your pickups, payments and recycling reports.">
      <Suspense fallback={<div className="skeleton h-80 w-full" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

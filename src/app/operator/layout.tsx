import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("operator", "/operator/dashboard");
  const u = session.user as { name: string; email: string; image?: string | null; role?: string };
  return (
    <DashboardShell role="operator" user={{ name: u.name, email: u.email, image: u.image, role: u.role }}>
      {children}
    </DashboardShell>
  );
}

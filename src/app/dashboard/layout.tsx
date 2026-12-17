import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("customer", "/dashboard");
  const u = session.user as { name: string; email: string; image?: string | null; role?: string };
  return (
    <DashboardShell role="customer" user={{ name: u.name, email: u.email, image: u.image, role: u.role }}>
      {children}
    </DashboardShell>
  );
}

import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("admin", "/admin/dashboard");
  const u = session.user as { name: string; email: string; image?: string | null; role?: string };
  return (
    <DashboardShell role="admin" user={{ name: u.name, email: u.email, image: u.image, role: u.role }}>
      {children}
    </DashboardShell>
  );
}

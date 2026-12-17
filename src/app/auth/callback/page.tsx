import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";

/** Landing page after OAuth: sends the user to their role's dashboard (or a safe redirect). */
export default async function AuthCallback({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const session = await getServerSession();
  if (!session) redirect("/login?error=google");
  const { redirect: r } = await searchParams;
  const safe = r && r.startsWith("/") && !r.startsWith("//") ? r : null;
  redirect(safe || dashboardPath((session.user as { role?: string }).role));
}

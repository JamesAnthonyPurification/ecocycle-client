import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { dashboardPath, type Role } from "./utils";

export async function getServerSession() {
  // Read the request headers OUTSIDE the try/catch: Next.js uses this call to mark the page as
  // per-request (dynamic). Swallowing it would bake a logged-out redirect into a prerendered page.
  const requestHeaders = await headers();
  try {
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (err) {
    console.error("[session] getSession failed:", err);
    return null;
  }
}

/** Server-side role guard for dashboard layouts. */
export async function requireRole(role: Role, currentPath: string) {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(currentPath)}`);
  const userRole = ((session.user as { role?: string }).role || "customer") as Role;
  if (userRole !== role) {
    // Admin & Operator visiting the customer area are sent to their own dashboard;
    // anyone else trying to reach a higher-privilege area sees "Access denied".
    if (role === "customer") redirect(dashboardPath(userRole));
    redirect("/access-denied");
  }
  return session;
}

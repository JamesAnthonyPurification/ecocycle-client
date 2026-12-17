import Link from "next/link";
import ErrorView from "@/components/layout/ErrorView";
import { getServerSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";

export const metadata = { title: "Access denied" };

export default async function AccessDeniedPage() {
  const session = await getServerSession();
  const role = (session?.user as { role?: string } | undefined)?.role;
  return (
    <ErrorView code="403" title="Access denied" message="Your account doesn't have permission to view this page. If you think this is a mistake, contact the administrator.">
      {session ? (
        <Link href={dashboardPath(role)} className="btn btn-primary">
          Go to my dashboard
        </Link>
      ) : (
        <Link href="/login" className="btn btn-primary">
          Log in
        </Link>
      )}
    </ErrorView>
  );
}

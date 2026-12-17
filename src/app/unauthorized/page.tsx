import Link from "next/link";
import ErrorView from "@/components/layout/ErrorView";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <ErrorView code="401" title="Please log in" message="You need to be logged in to view this page. Log in or create a free account to continue.">
      <Link href="/login" className="btn btn-primary">
        Log in
      </Link>
      <Link href="/register" className="btn btn-ghost">
        Register
      </Link>
    </ErrorView>
  );
}

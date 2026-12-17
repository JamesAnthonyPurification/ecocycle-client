import ErrorView from "@/components/layout/ErrorView";
import Link from "next/link";

export default function NotFound() {
  return (
    <ErrorView code="404" title="Page not found" message="This page seems to have been recycled. Check the address or head back to a page that exists.">
      <Link href="/waste-categories" className="btn btn-primary">
        Browse categories
      </Link>
    </ErrorView>
  );
}

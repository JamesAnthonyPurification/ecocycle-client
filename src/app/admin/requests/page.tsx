import { Suspense } from "react";
import AdminRequestsTable from "./AdminRequestsTable";
import { PageSkeleton } from "@/components/ui/Skeletons";

export const metadata = { title: "Collection Requests" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminRequestsTable />
    </Suspense>
  );
}

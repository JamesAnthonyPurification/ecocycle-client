import { Suspense } from "react";
import RequestPickupForm from "./RequestPickupForm";
import { PageSkeleton } from "@/components/ui/Skeletons";

export const metadata = { title: "Request Pickup" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RequestPickupForm />
    </Suspense>
  );
}

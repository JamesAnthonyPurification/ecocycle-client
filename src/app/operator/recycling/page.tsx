import { Suspense } from "react";
import RecyclingBoard from "./RecyclingBoard";
import { PageSkeleton } from "@/components/ui/Skeletons";

export const metadata = { title: "Sorting & Recycling" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RecyclingBoard />
    </Suspense>
  );
}

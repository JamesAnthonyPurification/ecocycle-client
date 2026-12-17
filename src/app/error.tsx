"use client";
import { useEffect } from "react";
import ErrorView from "@/components/layout/ErrorView";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <ErrorView code="500" title="Something went wrong" message="An unexpected error occurred on our side. Please try again — if it keeps happening, contact support.">
      <button className="btn btn-primary" onClick={() => reset()}>
        Try again
      </button>
    </ErrorView>
  );
}

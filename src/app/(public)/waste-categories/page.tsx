import type { Metadata } from "next";
import { Suspense } from "react";
import { publicFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";
import CategoriesBrowser from "./CategoriesBrowser";

export const metadata: Metadata = { title: "Waste Categories" };

export default async function WasteCategoriesPage() {
  const categories = await publicFetch<Category[]>("/api/public/categories", []);
  return (
    <>
      <section className="bg-base-200">
        <div className="container-x py-14 text-center md:py-16">
          <span className="section-eyebrow">Accepted waste</span>
          <h1 className="mt-3 text-4xl font-bold md:text-5xl">Waste categories</h1>
          <p className="section-subtitle mx-auto">Everything we currently collect, what belongs in each category and how much it costs per kilogram.</p>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <Suspense fallback={<div className="skeleton h-96 w-full" />}>
            <CategoriesBrowser categories={categories} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

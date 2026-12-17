import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import type { Category } from "@/lib/types";
import { money } from "@/lib/utils";

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <article className="card-eco group flex h-full flex-col overflow-hidden">
      <div className="relative h-44 overflow-hidden bg-base-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={category.image} alt={category.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="badge badge-sm absolute left-3 top-3 border-0 bg-base-100/90 font-semibold text-primary">{money(category.pricePerKg)}/kg</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{category.name}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-base-content/70">{category.description}</p>
        <Link href={`/waste-categories?category=${category._id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5">
          Learn more <LuArrowRight />
        </Link>
      </div>
    </article>
  );
}

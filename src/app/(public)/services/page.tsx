import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowRight, LuBuilding2, LuHouse, LuCalendarClock, LuRecycle, LuFileChartColumn, LuCheck } from "react-icons/lu";
import Reveal from "@/components/ui/Reveal";
import { publicFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";
import { money } from "@/lib/utils";

export const metadata: Metadata = { title: "Our Services" };

const PROGRAMS = [
  { icon: LuHouse, title: "Household pickup", text: "On-demand doorstep collection for homes and apartments — any mix of categories in one request." },
  { icon: LuBuilding2, title: "Business & office collection", text: "Larger volumes from offices, shops and restaurants with weight-based billing and digital receipts." },
  { icon: LuCalendarClock, title: "Scheduled pickups", text: "Choose your preferred date and time slot; the assigned operator confirms the final schedule." },
  { icon: LuRecycle, title: "Sorting & recycling", text: "Collected waste is sorted into recyclable and non-recyclable streams and sent to partner facilities." },
  { icon: LuFileChartColumn, title: "Recycling reports", text: "Every completed request includes a recycling summary so you can see your real environmental impact." },
];

export default async function ServicesPage() {
  // Services are driven by the Admin-managed waste categories (no separate service system)
  const categories = await publicFetch<Category[]>("/api/public/categories", []);
  return (
    <>
      <section className="bg-base-200">
        <div className="container-x py-14 text-center md:py-20">
          <span className="section-eyebrow">Our services</span>
          <h1 className="mt-3 text-4xl font-bold md:text-5xl">Collection services for every kind of waste</h1>
          <p className="section-subtitle mx-auto">From a few kilos of plastic to a full office clear-out, we collect, weigh, sort and recycle.</p>
          <Link href="/dashboard/request-pickup" className="btn btn-primary mt-8">
            Request Pickup <LuArrowRight />
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <h2 className="section-title">How we serve you</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMS.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 0.06} className="h-full">
                <div className="card-eco h-full p-6">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary/10 text-secondary">
                    <p.icon size={24} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-base-200">
        <div className="container-x">
          <span className="section-eyebrow">Available collection services</span>
          <h2 className="section-title">Collection by category</h2>
          <p className="section-subtitle">Live services and rates, managed by our team.</p>
          {categories.length === 0 ? (
            <p className="mt-10 text-base-content/60">No collection services are available right now. Please check back soon.</p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {categories.map((c, i) => (
                <Reveal key={c._id} delay={(i % 2) * 0.06} className="h-full">
                  <article className="card-eco flex h-full flex-col overflow-hidden sm:flex-row">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt={c.name} className="h-44 w-full object-cover sm:h-auto sm:w-44" />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold">{c.name} collection</h3>
                        <span className="badge badge-primary badge-soft shrink-0">{money(c.pricePerKg)}/kg</span>
                      </div>
                      <p className="mt-2 text-sm text-base-content/70">{c.description}</p>
                      {c.examples?.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-base-content/70">
                          {c.examples.slice(0, 4).map((e) => (
                            <li key={e} className="flex items-center gap-1">
                              <LuCheck className="text-primary" /> {e}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto flex gap-2 pt-4">
                        <Link href={`/dashboard/request-pickup?category=${c._id}`} className="btn btn-primary btn-sm">
                          Request Pickup
                        </Link>
                        <Link href={`/waste-categories?category=${c._id}`} className="btn btn-ghost btn-sm">
                          Details
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuCalendarCheck,
  LuClipboardList,
  LuCreditCard,
  LuLeaf,
  LuMapPin,
  LuRecycle,
  LuShieldCheck,
  LuSparkles,
  LuTruck,
  LuUserCheck,
  LuWallet,
  LuDroplets,
  LuZap,
  LuTreePine,
  LuChartBar,
} from "react-icons/lu";
import Reveal from "@/components/ui/Reveal";
import CategoryCard from "@/components/home/CategoryCard";
import { publicFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";

type Impact = { collected: number; recycled: number; pickups: number; customers: number; areas: number; categories: number };

const WHY = [
  { icon: LuTruck, title: "Doorstep pickup", text: "Choose a date and time slot — a verified operator collects right from your door." },
  { icon: LuWallet, title: "Transparent pricing", text: "Clear per-kg rates. You only pay for the actual weight collected, nothing hidden." },
  { icon: LuShieldCheck, title: "Secure payments", text: "Pay online through Stripe. Every transaction is verified server-side." },
  { icon: LuRecycle, title: "Verified recycling", text: "See exactly how much of your waste was recycled and at which facility." },
  { icon: LuMapPin, title: "Live tracking", text: "Follow each request from submission to completion with a clear status timeline." },
  { icon: LuSparkles, title: "AI assistant", text: "Not sure where something goes? EcoBot suggests the right category instantly." },
];

const STEPS = [
  { icon: LuClipboardList, title: "Submit a request", text: "Pick waste categories, estimate weight and choose a pickup slot." },
  { icon: LuUserCheck, title: "Admin approves", text: "Our team reviews it and assigns a nearby operator." },
  { icon: LuTruck, title: "Operator collects", text: "The operator confirms the schedule, then collects and weighs your waste." },
  { icon: LuCreditCard, title: "Pay the fee", text: "Pay the final fee based on actual weight — securely online." },
  { icon: LuRecycle, title: "Sorted & recycled", text: "Waste is sorted and sent to partner recycling centers." },
];

const FAQ = [
  { q: "How is the collection fee calculated?", a: "Each category has a price per kg. Your estimate uses your estimated weight; the final fee uses the actual weight recorded by the operator × the price saved when you submitted the request." },
  { q: "Can I cancel a request?", a: "Yes — while it is Requested, Approved or Scheduled. Once collection starts it can no longer be cancelled from your dashboard." },
  { q: "Which areas do you serve?", a: "All active service areas listed in the pickup form. New areas are added regularly by our team." },
  { q: "When do I pay?", a: "Only after collection, once the final weight-based fee is confirmed. You'll get a notification with a Pay Now option." },
  { q: "How do I know my waste was recycled?", a: "After processing, your request shows a recycling summary with recyclable vs non-recyclable weight and the recycling center used." },
];

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(Math.round(n));
}

export default async function HomePage() {
  const [categories, impact] = await Promise.all([
    publicFetch<Category[]>("/api/public/categories", []),
    publicFetch<Impact>("/api/public/impact", { collected: 0, recycled: 0, pickups: 0, customers: 0, areas: 0, categories: 0 }),
  ]);
  const recyclingRate = impact.collected ? Math.round((impact.recycled / impact.collected) * 100) : 0;

  return (
    <>
      {/* 1. HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-base-200 to-base-100">
        <div className="leaf-pattern absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <Reveal>
            <span className="section-eyebrow">
              <LuLeaf /> Smart waste collection
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Cleaner cities start <span className="text-primary">at your doorstep</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-base-content/70">
              Book a waste pickup in minutes, pay only for what&apos;s collected, and see exactly how your plastic, paper, metal and
              e-waste get a second life.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/request-pickup" className="btn btn-primary btn-lg">
                Request Waste Pickup <LuArrowRight />
              </Link>
              <Link href="/services" className="btn btn-outline btn-lg">
                Explore Services
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-base-content/70">
              <span className="flex items-center gap-2"><LuBadgeCheck className="text-primary" /> Verified operators</span>
              <span className="flex items-center gap-2"><LuShieldCheck className="text-primary" /> Secure Stripe payments</span>
              <span className="flex items-center gap-2"><LuRecycle className="text-primary" /> Recycling reports</span>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/hero.svg" alt="EcoCycle truck collecting sorted recycling bins" className="mx-auto w-full max-w-xl drop-shadow-xl" />
          </Reveal>
        </div>
      </section>

      {/* 2. DYNAMIC CATEGORIES (from MongoDB) */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="section-eyebrow">What we collect</span>
              <h2 className="section-title">Waste categories</h2>
              <p className="section-subtitle">Live from our catalogue, with transparent per-kg pricing.</p>
            </div>
            <Link href="/waste-categories" className="btn btn-ghost text-primary">
              View all <LuArrowRight />
            </Link>
          </div>
          {categories.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-base-300 p-10 text-center text-base-content/60">
              Categories will appear here once they are published.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.slice(0, 8).map((c, i) => (
                <Reveal key={c._id} delay={(i % 4) * 0.06} className="h-full">
                  <CategoryCard category={c} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="section bg-base-200">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">Why EcoCycle</span>
            <h2 className="section-title">Waste management, made effortless</h2>
            <p className="section-subtitle mx-auto">Built for households and businesses who want reliable pickups and real environmental impact.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={(i % 3) * 0.08} className="h-full">
                <div className="card-eco h-full p-6">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                    <w.icon size={24} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="section">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">How it works</span>
            <h2 className="section-title">From your bin to a new product in 5 steps</h2>
          </div>
          <div className="relative mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
            <div className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-gradient-to-r from-primary/20 via-primary/60 to-primary/20 md:block" aria-hidden />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <div className="relative flex flex-col items-center text-center">
                  <div className="relative grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-content shadow-lg shadow-primary/30">
                    <s.icon size={28} />
                    <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-accent-content">{i + 1}</span>
                  </div>
                  <h3 className="mt-5 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-base-content/70">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. RECYCLING AWARENESS */}
      <section className="section bg-neutral text-neutral-content">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-green-300">
              <LuLeaf /> Recycling awareness
            </span>
            <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">Small actions, massive impact</h2>
            <p className="mt-4 leading-relaxed text-neutral-content/75">
              Much of what ends up in landfills could have been recycled or composted. Sorting waste at home is the single most
              effective step you can take — it keeps materials clean, valuable and out of rivers and drains.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Rinse bottles and cans — food residue can contaminate a whole batch.",
                "Keep paper dry and separate; wet paper cannot be recycled.",
                "Never put batteries or e-waste in general bins — they leak toxic metals.",
                "Compost kitchen scraps to cut household waste significantly.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <LuBadgeCheck className="mt-0.5 shrink-0 text-green-400" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: LuZap, stat: "~95%", text: "less energy to make aluminium from recycled cans than from raw ore" },
              { icon: LuTreePine, stat: "~17 trees", text: "saved by recycling one tonne of paper" },
              { icon: LuDroplets, stat: "450 yrs", text: "estimated time for a plastic bottle to break down in a landfill" },
              { icon: LuRecycle, stat: "∞", text: "glass can be recycled again and again without losing quality" },
            ].map((f, i) => (
              <Reveal key={f.stat} delay={i * 0.08} className="h-full">
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                  <f.icon className="text-green-400" size={26} />
                  <p className="mt-3 font-display text-3xl font-bold text-white">{f.stat}</p>
                  <p className="mt-1 text-sm text-neutral-content/70">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6a. LIVE IMPACT (additional section) */}
      <section className="section">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow"><LuChartBar /> Our impact</span>
            <h2 className="section-title">Real numbers from real pickups</h2>
            <p className="section-subtitle mx-auto">Live figures calculated from collections recorded on the platform.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Waste collected", value: `${fmt(impact.collected)} kg`, icon: LuTruck },
              { label: "Recycling rate", value: `${recyclingRate}%`, icon: LuRecycle },
              { label: "Pickups completed", value: fmt(impact.pickups), icon: LuCalendarCheck },
              { label: "Active service areas", value: fmt(impact.areas), icon: LuMapPin },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 0.06} className="h-full">
                <div className="card-eco h-full p-6 text-center">
                  <s.icon className="mx-auto text-primary" size={28} />
                  <p className="mt-3 font-display text-4xl font-extrabold">{s.value}</p>
                  <p className="mt-1 text-sm text-base-content/60">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6b. FAQ + CTA (additional section) */}
      <section className="section bg-base-200">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <span className="section-eyebrow">FAQ</span>
            <h2 className="section-title">Questions, answered</h2>
            <div className="mt-8 space-y-3">
              {FAQ.map((f, i) => (
                <div key={f.q} className="collapse-arrow collapse border border-base-300 bg-base-100">
                  <input type="radio" name="faq" defaultChecked={i === 0} aria-label={f.q} />
                  <div className="collapse-title font-semibold">{f.q}</div>
                  <div className="collapse-content text-sm text-base-content/70">
                    <p>{f.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Reveal className="h-full">
            <div className="flex h-full flex-col justify-center rounded-3xl bg-gradient-to-br from-primary to-secondary p-10 text-primary-content shadow-xl">
              <LuRecycle size={44} className="opacity-80" />
              <h3 className="mt-4 text-3xl font-bold text-white">Ready for your first pickup?</h3>
              <p className="mt-3 text-white/85">
                Create a free account, tell us what you have, and we&apos;ll take care of the rest — from collection to recycling.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/register" className="btn border-0 bg-white text-primary hover:bg-white/90">
                  Create account
                </Link>
                <Link href="/assistant" className="btn btn-outline border-white text-white hover:bg-white/10">
                  Ask EcoBot
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

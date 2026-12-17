import type { Metadata } from "next";
import Link from "next/link";
import { LuTarget, LuEye, LuHeartHandshake, LuLeaf, LuUsers, LuShieldCheck } from "react-icons/lu";
import Reveal from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <section className="bg-base-200">
        <div className="container-x grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <span className="section-eyebrow">About EcoCycle</span>
            <h1 className="mt-3 text-4xl font-bold md:text-5xl">We&apos;re on a mission to end improper waste disposal</h1>
            <p className="mt-5 text-lg leading-relaxed text-base-content/70">
              EcoCycle connects households and businesses with a professional collection team and certified recycling partners.
              We make the responsible choice the easy choice — transparent, trackable and fairly priced.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero.svg" alt="EcoCycle collection truck" className="mx-auto w-full max-w-lg" />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            { icon: LuTarget, title: "Our mission", text: "Make waste collection simple and accountable, so more material is recovered and less ends up in drains, rivers and landfills." },
            { icon: LuEye, title: "Our vision", text: "Zero-waste neighbourhoods where every household sorts at the source and every kilo is tracked to its final destination." },
            { icon: LuHeartHandshake, title: "Our promise", text: "Fair per-kg pricing, verified operators, secure payments and honest recycling reports — every single time." },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08} className="h-full">
              <div className="card-eco h-full p-7">
                <c.icon className="text-primary" size={30} />
                <h2 className="mt-4 text-xl font-semibold">{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-base-content/70">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section bg-base-200">
        <div className="container-x">
          <h2 className="section-title text-center">What we value</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { icon: LuLeaf, title: "Environment first", text: "We prioritise recycling and composting over disposal wherever possible." },
              { icon: LuUsers, title: "Community", text: "Our operators are local, trained and fairly paid." },
              { icon: LuShieldCheck, title: "Transparency", text: "Every request is traceable from pickup to processing." },
            ].map((v) => (
              <div key={v.title} className="text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-content">
                  <v.icon size={26} />
                </div>
                <h3 className="mt-4 font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-base-content/70">{v.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/register" className="btn btn-primary">
              Join EcoCycle
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

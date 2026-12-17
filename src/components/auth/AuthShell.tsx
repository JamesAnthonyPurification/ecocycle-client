import { LuRecycle, LuShieldCheck, LuTruck } from "react-icons/lu";

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="bg-base-200 py-12 md:py-16">
      <div className="container-x grid items-stretch gap-0 overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-primary to-secondary p-10 text-white lg:flex">
          <div className="leaf-pattern absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <h2 className="text-3xl font-bold">Turn waste into a resource.</h2>
            <p className="mt-3 text-white/85">Doorstep pickups, fair pricing and verified recycling — all tracked from your dashboard.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero.svg" alt="" className="relative mx-auto my-6 w-full max-w-sm" />
          <ul className="relative space-y-3 text-sm">
            <li className="flex items-center gap-3"><LuTruck /> Schedule pickups in under 2 minutes</li>
            <li className="flex items-center gap-3"><LuShieldCheck /> Secure, verified online payments</li>
            <li className="flex items-center gap-3"><LuRecycle /> See how much of your waste was recycled</li>
          </ul>
        </div>
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-base-content/60">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}

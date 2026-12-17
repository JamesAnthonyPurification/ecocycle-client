import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube, FaXTwitter } from "react-icons/fa6";
import { LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import Logo from "./Logo";
import { publicFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export default async function Footer() {
  const categories = await publicFetch<Category[]>("/api/public/categories", []);
  const year = new Date().getFullYear();
  const socials = [
    { href: "https://facebook.com", label: "Facebook", Icon: FaFacebookF },
    { href: "https://x.com", label: "X", Icon: FaXTwitter },
    { href: "https://instagram.com", label: "Instagram", Icon: FaInstagram },
    { href: "https://linkedin.com", label: "LinkedIn", Icon: FaLinkedinIn },
    { href: "https://youtube.com", label: "YouTube", Icon: FaYoutube },
  ];

  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-neutral-content/70">
            EcoCycle makes waste collection effortless for homes and businesses — doorstep pickup, transparent pricing and
            verified recycling, all in one platform.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-semibold text-white">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-neutral-content/70">
            {[
              ["/", "Home"],
              ["/about", "About Us"],
              ["/services", "Our Services"],
              ["/waste-categories", "Waste Categories"],
              ["/assistant", "AI Recycling Assistant"],
              ["/dashboard/request-pickup", "Request Pickup"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-semibold text-white">Waste Categories</h4>
          <ul className="space-y-2.5 text-sm text-neutral-content/70">
            {categories.length === 0 && <li>Categories coming soon</li>}
            {categories.slice(0, 6).map((c) => (
              <li key={c._id}>
                <Link href={`/waste-categories?category=${c._id}`} className="transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-semibold text-white">Contact Us</h4>
          <ul className="space-y-3 text-sm text-neutral-content/70">
            <li className="flex gap-3">
              <LuMapPin className="mt-0.5 shrink-0 text-primary" /> House 12, Road 7, Gulshan-1, Dhaka 1212, Bangladesh
            </li>
            <li className="flex gap-3">
              <LuPhone className="mt-0.5 shrink-0 text-primary" />
              <a href="tel:+8801700000000" className="hover:text-white">+880 1700-000000</a>
            </li>
            <li className="flex gap-3">
              <LuMail className="mt-0.5 shrink-0 text-primary" />
              <a href="mailto:support@ecocycle.com" className="hover:text-white">support@ecocycle.com</a>
            </li>
          </ul>
          <p className="mt-4 text-xs text-neutral-content/50">Support: Sat–Thu, 8:00 AM – 8:00 PM</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-sm text-neutral-content/60 sm:flex-row">
          <p>© {year} EcoCycle. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

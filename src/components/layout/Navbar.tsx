"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LuMenu, LuX, LuLayoutDashboard } from "react-icons/lu";
import Logo from "./Logo";
import UserMenu, { type MenuUser } from "./UserMenu";
import { useSession } from "@/lib/auth-client";
import { dashboardPath, cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/assistant", label: "AI Assistant" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the route changes (state adjusted during render, no effect needed)
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  const user = session?.user as MenuUser | undefined;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={cn("sticky top-0 z-40 w-full transition-all", scrolled ? "border-b border-base-300 bg-base-100/90 shadow-sm backdrop-blur" : "bg-base-100")}>
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive(l.href) ? "bg-primary/10 text-primary" : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {isPending ? (
            <div className="skeleton h-9 w-28 rounded-lg" />
          ) : user ? (
            <>
              <Link href={dashboardPath(user.role)} className="btn btn-primary btn-sm hidden sm:inline-flex">
                <LuLayoutDashboard /> Dashboard
              </Link>
              <UserMenu user={user} />
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
          <button className="btn btn-ghost btn-square lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            {open ? <LuX size={22} /> : <LuMenu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-base-300 bg-base-100 lg:hidden">
          <ul className="container-x flex flex-col gap-1 py-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={cn("block rounded-lg px-3 py-2.5 font-medium", isActive(l.href) ? "bg-primary/10 text-primary" : "hover:bg-base-200")}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 flex gap-2">
              {user ? (
                <Link href={dashboardPath(user.role)} className="btn btn-primary btn-block">
                  <LuLayoutDashboard /> Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn btn-outline flex-1">
                    Login
                  </Link>
                  <Link href="/register" className="btn btn-primary flex-1">
                    Register
                  </Link>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

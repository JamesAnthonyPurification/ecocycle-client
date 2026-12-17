"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LuLayoutDashboard,
  LuClipboardList,
  LuCirclePlus,
  LuCreditCard,
  LuUser,
  LuBell,
  LuTruck,
  LuRecycle,
  LuTags,
  LuUsers,
  LuMapPin,
  LuFactory,
  LuReceipt,
  LuMenu,
  LuHouse,
  LuBot,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import Logo from "@/components/layout/Logo";
import UserMenu, { type MenuUser } from "@/components/layout/UserMenu";
import NotificationBell from "./NotificationBell";
import ChatWidget from "@/components/chat/ChatWidget";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: IconType; exact?: boolean };

const NAV: Record<string, { base: string; title: string; items: NavItem[] }> = {
  customer: {
    base: "/dashboard",
    title: "Customer",
    items: [
      { href: "/dashboard", label: "Overview", icon: LuLayoutDashboard, exact: true },
      { href: "/dashboard/request-pickup", label: "Request Pickup", icon: LuCirclePlus },
      { href: "/dashboard/requests", label: "My Requests", icon: LuClipboardList },
      { href: "/dashboard/payments", label: "Payment History", icon: LuCreditCard },
      { href: "/dashboard/notifications", label: "Notifications", icon: LuBell },
      { href: "/dashboard/profile", label: "Profile", icon: LuUser },
    ],
  },
  operator: {
    base: "/operator",
    title: "Operator",
    items: [
      { href: "/operator/dashboard", label: "Overview", icon: LuLayoutDashboard },
      { href: "/operator/requests", label: "Assigned Requests", icon: LuTruck },
      { href: "/operator/recycling", label: "Sorting & Recycling", icon: LuRecycle },
      { href: "/operator/notifications", label: "Notifications", icon: LuBell },
      { href: "/operator/profile", label: "Profile", icon: LuUser },
    ],
  },
  admin: {
    base: "/admin",
    title: "Admin",
    items: [
      { href: "/admin/dashboard", label: "Overview", icon: LuLayoutDashboard },
      { href: "/admin/requests", label: "Collection Requests", icon: LuClipboardList },
      { href: "/admin/categories", label: "Waste Categories", icon: LuTags },
      { href: "/admin/operators", label: "Operators", icon: LuUsers },
      { href: "/admin/areas", label: "Service Areas", icon: LuMapPin },
      { href: "/admin/recycling-centers", label: "Recycling Centers", icon: LuFactory },
      { href: "/admin/payments", label: "Payments", icon: LuReceipt },
      { href: "/admin/notifications", label: "Notifications", icon: LuBell },
      { href: "/admin/profile", label: "Profile", icon: LuUser },
    ],
  },
};

export default function DashboardShell({ role, user, children }: { role: "customer" | "operator" | "admin"; user: MenuUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = NAV[role];

  // Close the menu when the route changes (state adjusted during render, no effect needed)
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  const active = (item: NavItem) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <div className="drawer lg:drawer-open">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" checked={open} onChange={(e) => setOpen(e.target.checked)} />
      <div className="drawer-content flex min-h-screen min-w-0 flex-col bg-base-200">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-base-300 bg-base-100/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <label htmlFor="dash-drawer" className="btn btn-ghost btn-square lg:hidden" aria-label="Open sidebar">
              <LuMenu size={22} />
            </label>
            <div className="lg:hidden">
              <Logo href={nav.items[0].href} />
            </div>
            <p className="hidden text-sm text-base-content/60 lg:block">
              Welcome back, <span className="font-semibold text-base-content">{user.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              <LuHouse /> Website
            </Link>
            <NotificationBell base={role === "customer" ? "/dashboard" : nav.base} />
            <UserMenu user={user} />
          </div>
        </header>
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <div className="drawer-side z-40">
        <label htmlFor="dash-drawer" aria-label="Close sidebar" className="drawer-overlay" />
        <aside className="flex min-h-full w-72 flex-col border-r border-base-300 bg-base-100">
          <div className="flex h-16 items-center border-b border-base-300 px-5">
            <Logo />
          </div>
          <div className="px-5 pt-5">
            <span className="badge badge-primary badge-soft">{nav.title} Panel</span>
          </div>
          <ul className="menu w-full flex-1 gap-1 p-3">
            {nav.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={cn("gap-3 rounded-lg py-2.5", active(item) && "menu-active bg-primary text-primary-content")}>
                  <item.icon size={18} /> {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {role === "customer" && (
            <div className="m-3 rounded-xl bg-gradient-to-br from-primary to-secondary p-4 text-primary-content">
              <LuBot size={22} />
              <p className="mt-2 text-sm font-semibold">Not sure what goes where?</p>
              <p className="text-xs opacity-85">Ask EcoBot, our AI recycling assistant.</p>
              <Link href="/assistant" className="btn btn-sm mt-3 border-0 bg-white text-primary hover:bg-white/90">
                Ask EcoBot
              </Link>
            </div>
          )}
        </aside>
      </div>
      {role === "customer" && <ChatWidget />}
    </div>
  );
}

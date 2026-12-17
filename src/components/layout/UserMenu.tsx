"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LuLayoutDashboard, LuLogOut, LuUser } from "react-icons/lu";
import { signOut } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { dashboardPath, statusLabel } from "@/lib/utils";

export type MenuUser = { name: string; email: string; image?: string | null; role?: string | null };

export function Avatar({ user, size = "w-9" }: { user: MenuUser; size?: string }) {
  const initials = user.name?.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return user.image ? (
    <div className="avatar">
      <div className={`${size} rounded-full ring-2 ring-primary/30`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.image} alt={user.name} referrerPolicy="no-referrer" />
      </div>
    </div>
  ) : (
    <div className="avatar avatar-placeholder">
      <div className={`${size} rounded-full bg-primary text-primary-content`}>
        <span className="text-sm font-semibold">{initials || "U"}</span>
      </div>
    </div>
  );
}

export default function UserMenu({ user }: { user: MenuUser }) {
  const router = useRouter();
  const base = dashboardPath(user.role);
  const profile = user.role === "admin" ? "/admin/profile" : user.role === "operator" ? "/operator/profile" : "/dashboard/profile";

  async function logout() {
    await signOut();
    clearTokenCache();
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Open profile menu">
        <Avatar user={user} />
      </button>
      <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-64 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
        <li className="menu-title px-2 py-2">
          <div className="flex items-center gap-3">
            <Avatar user={user} size="w-10" />
            <div className="min-w-0 normal-case">
              <p className="truncate font-semibold text-base-content">{user.name}</p>
              <p className="truncate text-xs font-normal text-base-content/60">{user.email}</p>
              <span className="badge badge-primary badge-soft badge-xs mt-1">{statusLabel(user.role || "customer")}</span>
            </div>
          </div>
        </li>
        <li>
          <Link href={base}>
            <LuLayoutDashboard /> Dashboard
          </Link>
        </li>
        <li>
          <Link href={profile}>
            <LuUser /> Profile
          </Link>
        </li>
        <li>
          <button onClick={logout} className="text-error">
            <LuLogOut /> Logout
          </button>
        </li>
      </ul>
    </div>
  );
}

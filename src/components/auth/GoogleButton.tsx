"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "@/lib/auth-client";

export default function GoogleButton({ redirect }: { redirect?: string | null }) {
  const [loading, setLoading] = useState(false);
  async function go() {
    setLoading(true);
    const callbackURL = `/auth/callback${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`;
    const { error } = await signIn.social({ provider: "google", callbackURL, errorCallbackURL: "/login?error=google" });
    if (error) {
      toast.error(error.message || "Google sign-in is not available right now");
      setLoading(false);
    }
  }
  return (
    <button type="button" className="btn btn-outline w-full" onClick={go} disabled={loading}>
      {loading ? <span className="loading loading-spinner loading-sm" /> : <FcGoogle size={20} />}
      Continue with Google
    </button>
  );
}

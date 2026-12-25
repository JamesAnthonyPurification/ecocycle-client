import "server-only";
import { connection } from "next/server";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

/** Server-side fetch for PUBLIC endpoints. Never throws: returns fallback on failure. */
export async function publicFetch<T>(path: string, fallback: T): Promise<T> {
  // Always fetch at request time (outside the try/catch so Next.js can mark the page as dynamic);
  // otherwise a build-time snapshot or fallback could be frozen into the page.
  await connection();
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) {
      console.error(`[publicFetch] ${path} -> HTTP ${res.status}`);
      return fallback;
    }
    const json = await res.json();
    return (json.data ?? fallback) as T;
  } catch (err) {
    console.error(`[publicFetch] ${path} failed:`, err);
    return fallback;
  }
}

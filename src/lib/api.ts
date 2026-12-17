"use client";
import { authClient } from "./auth-client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

let cachedToken: { value: string; exp: number } | null = null;

function decodeExp(token: string) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return (payload.exp as number) * 1000;
  } catch {
    return 0;
  }
}

/** Gets a short-lived JWT from Better Auth (cached until ~1 minute before expiry). */
export async function getToken(force = false): Promise<string | null> {
  if (!force && cachedToken && cachedToken.exp - Date.now() > 60_000) return cachedToken.value;
  const { data } = await authClient.token();
  if (!data?.token) {
    cachedToken = null;
    return null;
  }
  cachedToken = { value: data.token, exp: decodeExp(data.token) };
  return data.token;
}

export const clearTokenCache = () => {
  cachedToken = null;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = Omit<RequestInit, "body"> & { body?: unknown; auth?: boolean };

/** fetch wrapper for the Express API. Sends `Authorization: Bearer <token>` on protected calls. */
export async function api<T = unknown>(path: string, { body, auth = true, headers, ...rest }: Options = {}): Promise<T> {
  const doFetch = async (force = false) => {
    const h = new Headers(headers);
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isForm) h.set("Content-Type", "application/json");
    if (auth) {
      const token = await getToken(force);
      if (!token) throw new ApiError(401, "Please log in to continue");
      h.set("Authorization", `Bearer ${token}`);
    }
    return fetch(`${API_URL}${path}`, {
      ...rest,
      headers: h,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  };

  let res: Response;
  try {
    res = await doFetch();
    if (res.status === 401 && auth) res = await doFetch(true); // token may have rotated
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, "Cannot reach the server. Please check your connection.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new ApiError(res.status, json.message || "Something went wrong");
  return json as T;
}

/** Uploads an image (validated type + size) and returns the hosted URL. */
export async function uploadImage(file: File, folder: "categories" | "profiles" | "waste" | "proofs") {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) throw new ApiError(400, "Only JPG, PNG, WEBP or GIF images are allowed");
  if (file.size > 2 * 1024 * 1024) throw new ApiError(400, "Image must be 2MB or smaller");
  const form = new FormData();
  form.append("image", file);
  const res = await api<{ data: { url: string } }>(`/api/upload?folder=${folder}`, { method: "POST", body: form });
  return res.data.url;
}

export type Paginated<T> = { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } };

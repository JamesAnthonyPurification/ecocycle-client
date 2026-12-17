"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

type Result<T> = { key: string; path: string; data: T | null; error: string | null };

/** Fetches an Express API path (with JWT). Pass null to skip. */
export function useApi<T>(path: string | null) {
  const [tick, setTick] = useState(0);
  const key = path ? `${path}#${tick}` : "";
  const [result, setResult] = useState<Result<T>>({ key: "", path: "", data: null, error: null });

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<T>(path)
      .then((res) => !cancelled && setResult({ key, path, data: res, error: null }))
      .catch((e: Error) => !cancelled && setResult((r) => ({ key, path, data: r.path === path ? r.data : null, error: e.message })));
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((updater: T | null | ((prev: T | null) => T | null)) => {
    setResult((r) => ({ ...r, data: typeof updater === "function" ? (updater as (p: T | null) => T | null)(r.data) : updater }));
  }, []);

  // Loading while a new path is in flight; a reload() of the same path keeps showing the current data
  const loading = Boolean(path) && result.key !== key && result.path !== path;
  return { data: result.data, loading, error: loading ? null : result.error, reload, setData };
}

/** Builds a query string, skipping empty values. */
export function qs(params: Record<string, string | number | undefined | null>) {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") s.set(k, String(v));
  });
  const str = s.toString();
  return str ? `?${str}` : "";
}

/** Debounces a fast-changing value (search boxes). */
export function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

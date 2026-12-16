"use client";

import { useCallback, useEffect, useState } from "react";

export interface AsyncResourceState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
  reload: () => void;
}

interface Settled<T> {
  loader: () => Promise<T>;
  version: number;
  data: T | null;
  error: Error | null;
}

/**
 * Runs `loader` on mount, whenever its identity changes (wrap it in useCallback), and on reload().
 * While a newer request is in flight, the previous data stays visible.
 */
export function useAsyncResource<T>(loader: () => Promise<T>): AsyncResourceState<T> {
  const [version, setVersion] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loader().then(
      (data) => {
        if (!cancelled) setSettled({ loader, version, data, error: null });
      },
      (err: unknown) => {
        if (!cancelled) {
          setSettled({ loader, version, data: null, error: err instanceof Error ? err : new Error("Unknown error") });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [loader, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const current = settled !== null && settled.loader === loader && settled.version === version;
  return {
    data: settled?.data ?? null,
    error: settled?.error ?? null,
    loading: !current,
    reload,
  };
}

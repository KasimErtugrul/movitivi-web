"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  EMPTY_SEARCH_RESPONSE,
  type MultiSearchResponse,
  type SearchType,
} from "@/lib/tmdb/types";
import { fetchSearch, syncUrl } from "./searchApi";

const DEBOUNCE_MS = 350;

interface UseSearchArgs {
  initialQuery: string;
  initialType: SearchType;
  initialData: MultiSearchResponse;
}

export function useSearch({ initialQuery, initialType, initialData }: UseSearchArgs) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState<SearchType>(initialType);
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typeRef = useRef(initialType);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPending = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    abortRef.current?.abort();
  }, []);

  const execute = useCallback(
    async (q: string, t: SearchType, page: number) => {
      cancelPending();
      syncUrl(q, t, page);

      const trimmed = q.trim();
      if (!trimmed) {
        setData(EMPTY_SEARCH_RESPONSE);
        setLoading(false);
        setError(null);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);

      try {
        setData(await fetchSearch(trimmed, t, page, controller.signal));
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted) return; // yeni arama başladı, bunu yok say
        setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
        setLoading(false);
      }
    },
    [cancelPending]
  );

  // Yazarken otomatik arama (debounce).
  const changeQuery = useCallback(
    (value: string) => {
      setQuery(value);
      cancelPending();
      timerRef.current = setTimeout(
        () => void execute(value, typeRef.current, 1),
        DEBOUNCE_MS
      );
    },
    [cancelPending, execute]
  );

  const submit = useCallback(
    (value: string) => {
      setQuery(value);
      void execute(value, typeRef.current, 1);
    },
    [execute]
  );

  const changeType = useCallback(
    (next: SearchType) => {
      typeRef.current = next;
      setType(next);
      void execute(query, next, 1);
    },
    [execute, query]
  );

  const goToPage = useCallback(
    (page: number) => void execute(query, typeRef.current, page),
    [execute, query]
  );

  useEffect(() => cancelPending, [cancelPending]);

  return { query, type, data, loading, error, changeQuery, submit, changeType, goToPage };
}

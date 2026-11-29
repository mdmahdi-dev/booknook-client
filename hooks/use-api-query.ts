"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type QueryState<T> = {
  data: T | null;
  error: string | null;
  errorStatus: number | null;
  isLoading: boolean;
};

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function errorStatus(error: unknown): number | null {
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return null;
}

/**
 * Small client-side data hook with loading, error, and refetch support.
 * The latest fetcher is kept in a ref so inline callbacks don't retrigger
 * requests on every render; the ref is only written from an effect, never
 * during render. `reload()` flips the loading state where the action happens
 * (the event handler) and bumps the request id that retriggers the fetch.
 */
export function useApiQuery<T>(fetcher: () => Promise<T>) {
  const fetcherRef = useRef(fetcher);

  const [state, setState] = useState<QueryState<T>>({
    data: null,
    error: null,
    errorStatus: null,
    isLoading: true,
  });
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    let cancelled = false;

    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) {
          setState({
            data,
            error: null,
            errorStatus: null,
            isLoading: false,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState((current) => ({
            data: current.data,
            error: errorMessage(error),
            errorStatus: errorStatus(error),
            isLoading: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestId]);

  const reload = useCallback(() => {
    setState((current) => ({
      data: current.data,
      error: null,
      errorStatus: null,
      isLoading: true,
    }));
    setRequestId((current) => current + 1);
  }, []);

  return { ...state, reload };
}

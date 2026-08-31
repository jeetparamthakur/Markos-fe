'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import {
  fetchQuery,
  getQuerySnapshot,
  subscribeQuery,
  type QuerySnapshot,
} from './query-cache';

interface UseApiQueryOptions {
  enabled?: boolean;
  refetchIntervalMs?: number;
}

interface UseApiQueryResult<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<T | null>;
}

const EMPTY_SNAPSHOT: QuerySnapshot<never> = {
  data: null,
  error: null,
  isFetching: false,
};

export function useApiQuery<T>(
  queryKey: string,
  queryFn: () => Promise<T>,
  options: UseApiQueryOptions = {},
): UseApiQueryResult<T> {
  const { enabled = true, refetchIntervalMs } = options;
  const queryFnRef = useRef(queryFn);

  useEffect(() => {
    queryFnRef.current = queryFn;
  }, [queryFn]);

  const subscribe = useCallback(
    (callback: () => void) => subscribeQuery<T>(queryKey, callback),
    [queryKey],
  );

  const getSnapshot = useCallback(
    () => (enabled ? getQuerySnapshot<T>(queryKey) : EMPTY_SNAPSHOT),
    [enabled, queryKey],
  );

  const snapshot = useSyncExternalStore(
    enabled ? subscribe : () => () => {},
    getSnapshot,
    getSnapshot,
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    void fetchQuery(queryKey, () => queryFnRef.current());
  }, [enabled, queryKey]);

  const refetch = useCallback(async (): Promise<T | null> => {
    return fetchQuery(queryKey, () => queryFnRef.current(), { force: true });
  }, [queryKey]);

  useEffect(() => {
    if (!enabled || !refetchIntervalMs || refetchIntervalMs <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void refetch();
    }, refetchIntervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [enabled, refetchIntervalMs, refetch]);

  const resolvedFetching = enabled ? snapshot.isFetching : false;

  return {
    data: snapshot.data as T | null,
    error: snapshot.error,
    isLoading: resolvedFetching && snapshot.data === null,
    isFetching: resolvedFetching,
    refetch,
  };
}

import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

export function useQueryFilters<TKey extends string = string>() {
  const [searchParams, setSearchParams] = useSearchParams();

  const getFilter = useCallback(
    <TValue extends string = string>(key: TKey, fallback: TValue): TValue => {
      return (searchParams.get(key) as TValue) ?? fallback;
    },
    [searchParams],
  );

  const setFilter = useCallback(
    (key: TKey, value: string | null | undefined) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || value === 'ALL') {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setFilters = useCallback(
    (updates: Partial<Record<TKey, string | null | undefined>>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (!value || value === 'ALL') {
              next.delete(key);
            } else {
              next.set(key, value as string);
            }
          });
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const resetFilters = useCallback(
    (keys?: TKey[]) => {
      setSearchParams(
        (prev) => {
          if (!keys) return new URLSearchParams();
          const next = new URLSearchParams(prev);
          keys.forEach((key) => next.delete(key));
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { getFilter, setFilter, setFilters, resetFilters };
}
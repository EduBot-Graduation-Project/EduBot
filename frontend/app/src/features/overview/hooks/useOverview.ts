import { useQuery } from '@tanstack/react-query';
import { overviewApi } from '../api/overview.api';

export const OVERVIEW_QUERY_KEY = ['dashboard', 'overview'] as const;

export function useOverview() {
  return useQuery({
    queryKey: OVERVIEW_QUERY_KEY,
    queryFn: overviewApi.getOverview,
  });
}
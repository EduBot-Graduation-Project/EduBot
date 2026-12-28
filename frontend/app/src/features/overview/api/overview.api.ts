import { apiClient } from '@/shared/lib/api-client';
import type { DashboardOverview } from '../types/overview.types';

export const overviewApi = {
  getOverview: () => apiClient.get<DashboardOverview>('/dashboard/overview'),
};
import { apiClient } from '@/shared/lib/api-client';
import type {
  ActiveSession,
  CreateSessionRequest,
  CreateSessionResponse,
} from '../types/session.types';

export const sessionApi = {
  getActive: () => apiClient.get<ActiveSession[]>('/sessions/active'),

  getById: (id: string) => apiClient.get<ActiveSession>(`/sessions/${id}`),

  create: (payload: CreateSessionRequest) =>
    apiClient.post<CreateSessionResponse>('/sessions', payload),

  start: (id: string) => apiClient.post<ActiveSession>(`/sessions/${id}/start`),
};
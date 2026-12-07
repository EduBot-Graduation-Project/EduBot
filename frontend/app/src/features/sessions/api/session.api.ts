import { apiClient } from '@/shared/lib/api-client';
import type {
  ActiveSession,
  CreateSessionRequest,
  CreateSessionResponse,
} from '../types/session.types';

export const sessionApi = {
  getActive: () => apiClient.get<ActiveSession[]>('/sessions/active'),

  create: (payload: CreateSessionRequest) =>
    apiClient.post<CreateSessionResponse>('/sessions', payload),
};
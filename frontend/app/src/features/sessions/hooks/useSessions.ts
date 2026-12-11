import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { ApiError } from '@/shared/lib/api-client';
import { sessionApi } from '../api/session.api';
import type { CreateSessionRequest } from '../types/session.types';

export const SESSIONS_QUERY_KEY = ['sessions'] as const;
export const ACTIVE_SESSIONS_QUERY_KEY = [
  ...SESSIONS_QUERY_KEY,
  'active',
] as const;

export function useActiveSessions(isRealtimeConnected = false) {
  return useQuery({
    queryKey: ACTIVE_SESSIONS_QUERY_KEY,
    queryFn: () => sessionApi.getActive(),
    refetchInterval: (query) => {
      if (isRealtimeConnected) return false;

      const sessions = query.state.data ?? [];
      const hasPreparingSession = sessions.some(
        (session) => session.sessionStateEnum === 'Preparing',
      );
      return hasPreparingSession ? 5000 : false;
    },
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSessionRequest) => sessionApi.create(payload),
    onSuccess: (createdSession) => {
      queryClient.invalidateQueries({ queryKey: ACTIVE_SESSIONS_QUERY_KEY });
      toast.success(
        createdSession.sessionStateEnum === 'Preparing'
          ? 'Session created. AI is preparing the lesson...'
          : 'Session is ready to start.',
      );
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Failed to create session.';
      toast.error(message);
    },
  });
}
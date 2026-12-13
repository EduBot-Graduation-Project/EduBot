import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { ApiError } from '@/shared/lib/api-client';
import { sessionApi } from '../api/session.api';
import type { ActiveSession, CreateSessionRequest } from '../types/session.types';

export const SESSIONS_QUERY_KEY = ['sessions'] as const;
export const ACTIVE_SESSIONS_QUERY_KEY = [
  ...SESSIONS_QUERY_KEY,
  'active',
] as const;

export const sessionDetailQueryKey = (id: string) =>
  [...SESSIONS_QUERY_KEY, 'detail', id] as const;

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

export function useSession(id: string) {
  return useQuery({
    queryKey: sessionDetailQueryKey(id),
    queryFn: () => sessionApi.getById(id),
    enabled: Boolean(id),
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

export function useStartSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => sessionApi.start(id),
    onSuccess: (updatedSession) => {
      queryClient.setQueryData<ActiveSession>(
        sessionDetailQueryKey(updatedSession.sessionId),
        updatedSession,
      );
      queryClient.setQueryData<ActiveSession[]>(
        ACTIVE_SESSIONS_QUERY_KEY,
        (oldSessions = []) =>
          oldSessions.map((session) =>
            session.sessionId === updatedSession.sessionId
              ? updatedSession
              : session,
          ),
      );
      toast.success(
        `Session started for ${updatedSession.classroomName}. Robot is now explaining.`,
      );
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError ? error.message : 'Failed to start session.';
      toast.error(message);
    },
  });
}
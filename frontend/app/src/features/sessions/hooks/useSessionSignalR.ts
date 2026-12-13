import { useEffect, useRef, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { TOKEN_KEY } from '@/shared/lib/auth';
import type { ActiveSession } from '../types/session.types';
import {
  ACTIVE_SESSIONS_QUERY_KEY,
  sessionDetailQueryKey,
} from './useSessions';

export type SignalRConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';

function getHubUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5019/api';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');
  return `${baseUrl}/session-hub`;
}

export function useSessionSignalR() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SignalRConnectionStatus>('connecting');
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus('disconnected');
      return;
    }

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(getHubUrl(), {
        accessTokenFactory: () => localStorage.getItem(TOKEN_KEY) ?? '',
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connectionRef.current = connection;

    const joinActiveGroup = async () => {
      try {
        await connection.invoke('JoinActiveSessions');
      } catch (err) {
        console.error('Failed to invoke JoinActiveSessions:', err);
      }
    };

    connection.on('SessionUpdated', (updatedSession: ActiveSession) => {
      queryClient.setQueryData<ActiveSession>(
        sessionDetailQueryKey(updatedSession.sessionId),
        (oldDetail) => (oldDetail ? updatedSession : undefined),
      );

      queryClient.setQueryData<ActiveSession[]>(
        ACTIVE_SESSIONS_QUERY_KEY,
        (oldSessions = []) => {
          if (updatedSession.sessionStateEnum === 'Completed') {
            return oldSessions.filter(
              (s) => s.sessionId !== updatedSession.sessionId,
            );
          }

          const exists = oldSessions.some(
            (s) => s.sessionId === updatedSession.sessionId,
          );

          if (!exists) {
            return [updatedSession, ...oldSessions];
          }

          return oldSessions.map((session) => {
            if (session.sessionId !== updatedSession.sessionId) {
              return session;
            }

            if (
              session.sessionStateEnum === 'Preparing' &&
              updatedSession.sessionStateEnum === 'Ready'
            ) {
              toast.success(
                `Lesson "${updatedSession.lessonTitle}" is ready for ${updatedSession.classroomName}!`,
              );
            }

            return updatedSession;
          });
        },
      );
    });

    connection.onreconnecting(() => {
      setStatus('reconnecting');
    });

    connection.onreconnected(async () => {
      setStatus('connected');
      await joinActiveGroup();
      queryClient.invalidateQueries({ queryKey: ACTIVE_SESSIONS_QUERY_KEY });
    });

    connection.onclose(() => {
      setStatus('disconnected');
    });

    let isMounted = true;

    connection
      .start()
      .then(async () => {
        if (!isMounted) return;
        setStatus('connected');
        await joinActiveGroup();
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('SignalR connection failed:', err);
        setStatus('disconnected');
      });

    return () => {
      isMounted = false;
      connection.off('SessionUpdated');
      connection.stop();
    };
  }, [queryClient]);

  return { status };
}
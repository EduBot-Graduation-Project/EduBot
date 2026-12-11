import {
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  PauseCircle,
  Play,
  School,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router';

import { EmptyState } from '@/shared/components/common/EmptyState';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { SESSION_STATE_META } from '../components/session.constants';
import { useSession, useStartSession } from '../hooks/useSessions';
import {
  useSessionSignalR,
  type SignalRConnectionStatus,
} from '../hooks/useSessionSignalR';

const STATUS_BADGE_CONFIG: Record<
  SignalRConnectionStatus,
  { label: string; dotClass: string }
> = {
  connected: {
    label: 'Live Sync',
    dotClass: 'bg-emerald-500 animate-pulse',
  },
  connecting: {
    label: 'Connecting...',
    dotClass: 'bg-amber-500 animate-ping',
  },
  reconnecting: {
    label: 'Reconnecting...',
    dotClass: 'bg-amber-500 animate-ping',
  },
  disconnected: {
    label: 'Offline',
    dotClass: 'bg-rose-500',
  },
};

export function SessionDetailsPage() {
  const { sessionId = '' } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const { status: realtimeStatus } = useSessionSignalR();
  const { data: session, isLoading, isError } = useSession(sessionId);
  const startSessionMutation = useStartSession();

  const badgeInfo = STATUS_BADGE_CONFIG[realtimeStatus];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-44 rounded-lg" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="space-y-6">
        <Button
            variant="ghost"
            onClick={() => navigate('/operator/sessions')}
            className="gap-2"
            >
            <ArrowLeft className="size-4" />
            Back to Live Sessions
        </Button>

        <EmptyState
          icon={Bot}
          title="Session not found"
          description="This session may have already ended or the link is invalid."
          action={
            <Button onClick={() => navigate('/operator/sessions')}>
                Return to Sessions
            </Button>
        }
        />
      </div>
    );
  }

  const stateMeta = SESSION_STATE_META[session.sessionStateEnum];
  const isPreparing = session.sessionStateEnum === 'Preparing';
  const isReady = session.sessionStateEnum === 'Ready';
  const isExplaining = session.sessionStateEnum === 'Explaining';
  const isPaused = session.sessionStateEnum === 'Paused';
  const isCompleted = session.sessionStateEnum === 'Completed';

  const handleStartSession = () => {
    startSessionMutation.mutate(session.sessionId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/operator/sessions')}
            className="gap-2"
            >
            <ArrowLeft className="size-4" />
            Back to Live Sessions
        </Button>

        <Badge
          variant="outline"
          className="inline-flex h-8 items-center gap-2 rounded-full border-border/70 bg-card/70 px-3 text-xs font-medium"
        >
          <span className={`size-2 rounded-full ${badgeInfo.dotClass}`} />
          {badgeInfo.label}
        </Badge>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={stateMeta.badgeVariant} className="gap-1.5">
                <span
                  className={`size-1.5 rounded-full ${stateMeta.dotClassName}`}
                />
                {stateMeta.label}
              </Badge>

              <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <School className="size-3.5 text-primary" />
                {session.classroomName}
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {session.lessonTitle}
              </h1>
              <p className="text-sm text-muted-foreground">
                {stateMeta.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPreparing && (
              <Button disabled variant="secondary" size="lg" className="gap-2">
                <Clock className="size-4 animate-spin" />
                AI Preparing Lesson...
              </Button>
            )}

            {isReady && (
              <Button
                size="lg"
                onClick={handleStartSession}
                disabled={startSessionMutation.isPending}
                className="gap-2"
              >
                {startSessionMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Starting Session...
                  </>
                ) : (
                  <>
                    <Play className="size-4" />
                    Start Session
                  </>
                )}
              </Button>
            )}

            {isExplaining && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <Bot className="size-4 animate-bounce" />
                Robot is actively explaining
              </div>
            )}

            {isPaused && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-600 dark:text-amber-400">
                <PauseCircle className="size-4" />
                Session is currently paused
              </div>
            )}

            {isCompleted && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted px-4 py-2.5 text-sm font-medium text-muted-foreground">
                <CheckCircle2 className="size-4" />
                Session completed
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <School className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Target Classroom
              </p>
              <p className="text-lg font-semibold text-foreground">
                {session.classroomName}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Active Lesson
              </p>
              <p className="truncate text-lg font-semibold text-foreground">
                {session.lessonTitle}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Layers className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Current Chunk Progress
              </p>
              <p className="text-lg font-semibold text-foreground">
                Chunk #{session.currentChunkOrder}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useMemo } from 'react';
import { Plus, Presentation, RefreshCw, Search } from 'lucide-react';

import { EmptyState } from '@/shared/components/common/EmptyState';
import { PageHeader } from '@/shared/components/common/PageHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useQueryFilters } from '@/shared/hooks/useQueryFilters';
import { ActiveSessionCard } from '../components/ActiveSessionCard';
import { CreateSessionDialog } from '../components/CreateSessionDialog';
import { ACTIVE_SESSION_STATES } from '../components/session.constants';
import { useActiveSessions } from '../hooks/useSessions';
import {
  useSessionSignalR,
  type SignalRConnectionStatus,
} from '../hooks/useSessionSignalR';
import type { SessionStateEnum } from '../types/session.types';

type StateFilter = SessionStateEnum | 'ALL';
type ModalMode = 'create' | '';
type SessionFilterKey = 'state' | 'q' | 'modal';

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

export function LiveSessionsPage() {
  const { getFilter, setFilter, resetFilters } =
    useQueryFilters<SessionFilterKey>();

  const selectedState = getFilter<StateFilter>('state', 'ALL');
  const searchQuery = getFilter('q', '');
  const modalMode = getFilter<ModalMode>('modal', '');

  const isCreateOpen = modalMode === 'create';
  const closeModal = () => resetFilters(['modal']);

  const { status: realtimeStatus } = useSessionSignalR();
  const isRealtimeConnected = realtimeStatus === 'connected';

  const {
    data: sessions = [],
    isLoading,
    isFetching,
    refetch,
  } = useActiveSessions(isRealtimeConnected);

  const busyClassroomIds = useMemo(
    () => new Set(sessions.map((s) => s.classroomId)),
    [sessions],
  );

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return sessions.filter((session) => {
      const matchesState =
        selectedState === 'ALL' || session.sessionStateEnum === selectedState;

      const matchesQuery =
        !query ||
        session.classroomName.toLowerCase().includes(query) ||
        session.lessonTitle.toLowerCase().includes(query);

      return matchesState && matchesQuery;
    });
  }, [sessions, selectedState, searchQuery]);

  const hasActiveFilters =
    selectedState !== 'ALL' || searchQuery.trim().length > 0;

  const badgeInfo = STATUS_BADGE_CONFIG[realtimeStatus];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Sessions"
        description="Monitor active classroom sessions, track AI lesson preparation, and launch new robot-led lessons."
        action={
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="hidden h-9 items-center gap-2 rounded-full border-border/70 bg-card/70 px-3 text-xs font-medium sm:inline-flex"
            >
              <span className={`size-2 rounded-full ${badgeInfo.dotClass}`} />
              {badgeInfo.label}
            </Badge>

            <Button
              variant="outline"
              size="icon"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh active sessions"
            >
              <RefreshCw
                className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
              />
            </Button>

            <Button onClick={() => setFilter('modal', 'create')}>
              <Plus className="mr-2 size-4" />
              New Session
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={selectedState}
          onValueChange={(value: string) => setFilter('state', value)}
        >
          <TabsList>
            <TabsTrigger value="ALL">All ({sessions.length})</TabsTrigger>
            {ACTIVE_SESSION_STATES.map((state) => (
              <TabsTrigger key={state} value={state}>
                {state}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search classroom or lesson..."
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          icon={Presentation}
          title={
            hasActiveFilters
              ? 'No matching active sessions'
              : 'No active sessions right now'
          }
          description={
            hasActiveFilters
              ? 'Try clearing your search query or switching the session state filter.'
              : 'All classrooms are currently idle. Start a new session to assign a lesson to a classroom.'
          }
          action={
            !hasActiveFilters ? (
              <Button onClick={() => setFilter('modal', 'create')}>
                <Plus className="mr-2 size-4" />
                Start First Session
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSessions.map((session) => (
            <ActiveSessionCard key={session.sessionId} session={session} />
          ))}
        </div>
      )}

      <CreateSessionDialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        busyClassroomIds={busyClassroomIds}
      />
    </div>
  );
}
import {
  BookOpen,
  Clock,
  Layers,
  Play,
  Radio,
  School,
} from 'lucide-react';
import { useNavigate } from 'react-router';

import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import type { ActiveSession } from '../types/session.types';
import { SESSION_STATE_META } from './session.constants';

interface ActiveSessionCardProps {
  session: ActiveSession;
}

export function ActiveSessionCard({ session }: ActiveSessionCardProps) {
  const navigate = useNavigate();
  const stateMeta = SESSION_STATE_META[session.sessionStateEnum];
  const isPreparing = session.sessionStateEnum === 'Preparing';
  const isReady = session.sessionStateEnum === 'Ready';

  const handleOpenSession = () => {
    navigate(`/operator/sessions/${session.sessionId}`);
  };

  return (
    <div className="group flex flex-col justify-between gap-5 rounded-xl border border-border/60 bg-card p-5 shadow-xs transition-all duration-200 hover:scale-103 hover:border-border hover:border-l-primary hover:shadow-md lg:border-l-4 lg:border-l-primary/60">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <School className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Classroom
              </p>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                {session.classroomName}
              </h3>
            </div>
          </div>

          <Badge variant={stateMeta.badgeVariant} className="gap-1.5">
            <span className={`size-1.5 rounded-full ${stateMeta.dotClassName}`} />
            {stateMeta.label}
          </Badge>
        </div>

        <div className="space-y-2 rounded-lg bg-muted/40 p-3.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <BookOpen className="size-4 shrink-0 text-primary" />
            <span className="truncate">{session.lessonTitle}</span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {stateMeta.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/50 pt-3.5">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Layers className="size-3.5" />
          <span>
            Chunk{' '}
            <strong className="font-semibold text-foreground">
              #{session.currentChunkOrder}
            </strong>
          </span>
        </div>

        <Button
          size="sm"
          variant={isPreparing ? 'secondary' : 'default'}
          disabled={isPreparing}
          onClick={handleOpenSession}
          className="gap-1.5"
        >
          {isPreparing ? (
            <>
              <Clock className="size-3.5 animate-spin" />
              Processing...
            </>
          ) : isReady ? (
            <>
              <Play className="size-3.5" />
              Start Session
            </>
          ) : (
            <>
              <Radio className="size-3.5" />
              Open Session
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
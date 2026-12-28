import { EmptyState } from '@/shared/components/common/EmptyState';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { BookOpen, Clock } from 'lucide-react';
import type { LastFinishedSession } from '../types/overview.types';

interface RecentSessionsCardProps {
  sessions?: LastFinishedSession[];
  isLoading: boolean;
}

function formatCompletedAt(dateStr: string) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function RecentSessionsCard({
  sessions = [],
  isLoading,
}: RecentSessionsCardProps) {
  return (
    <Card className="lg:col-span-5">
      <CardHeader>
        <CardTitle>Recent Completed Sessions</CardTitle>
        <CardDescription>Last 5 finished lessons across classrooms</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No completed sessions yet"
            description="Finished classroom sessions will appear here automatically."
            className="py-8"
          />
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 p-3 transition-colors hover:bg-muted/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <BookOpen className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {session.lessonTitle}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {formatCompletedAt(session.completedAt)}
                    </p>
                  </div>
                </div>

                <Badge variant="secondary" className="shrink-0">
                  {session.classroomName}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
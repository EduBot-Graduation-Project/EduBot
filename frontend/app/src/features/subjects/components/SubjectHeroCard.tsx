import { CheckCircle2, Clock, Layers } from 'lucide-react';

import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { formatGradeLabel } from '@/shared/utils/grade';
import type { SubjectDetails } from '../types/subject.types';
import { TERM_LABELS } from './subject.constants';

interface SubjectHeroCardProps {
  subject: SubjectDetails;
}

export function SubjectHeroCard({ subject }: SubjectHeroCardProps) {
  const lessons = subject.lessons ?? [];
  const readyCount = lessons.filter(
    (l) => l.lessonStatusEnum === 'Ready',
  ).length;
  const pendingCount = lessons.length - readyCount;

  return (
    <Card className="overflow-hidden border-border bg-card">
      <CardHeader className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-primary/20 bg-primary/10 text-primary hover:bg-primary/15">
              {formatGradeLabel(subject.gradeLevelEnum)}
            </Badge>
            <Badge variant="secondary">{TERM_LABELS[subject.termEnum]}</Badge>
          </div>

          <CardTitle className="text-2xl font-bold tracking-tight">
            {subject.name}
          </CardTitle>
          <CardDescription className="max-w-2xl text-sm text-muted-foreground">
            {subject.description ||
              'No description provided for this subject.'}
          </CardDescription>
        </div>

        {/* Quick Stats Pills */}
        <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0 sm:gap-3">
          <div className="flex items-center gap-2 rounded-xl border bg-muted/30 px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary sm:size-8">
              <Layers className="size-3.5 sm:size-4" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground sm:text-xs">
                Total
              </p>
              <p className="text-sm font-bold">{lessons.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border bg-muted/30 px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary sm:size-8">
              <CheckCircle2 className="size-3.5 sm:size-4" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground sm:text-xs">
                Ready
              </p>
              <p className="text-sm font-bold">{readyCount}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border bg-muted/30 px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:size-8">
              <Clock className="size-3.5 sm:size-4" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground sm:text-xs">
                Pending
              </p>
              <p className="text-sm font-bold">{pendingCount}</p>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
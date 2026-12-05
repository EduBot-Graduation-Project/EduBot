import { ArrowRight, BookOpen } from 'lucide-react';

import { formatGradeLabel } from '@/features/classrooms/components/ClassroomFormDialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import type { Subject } from '../types/subject.types';
import { TERM_LABELS } from './subject.constants';

interface SubjectCardProps {
  subject: Subject;
  onSelect: (subject: Subject) => void;
}

export function SubjectCard({ subject, onSelect }: SubjectCardProps) {
  return (
    <Card className="group flex flex-col justify-between overflow-hidden border-t-4 border-t-primary/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge className="border-primary/20 bg-primary/10 text-primary hover:bg-primary/15">
            {formatGradeLabel(subject.gradeLevelEnum)}
          </Badge>
          <Badge
            variant="outline"
            className="border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
          >
            {TERM_LABELS[subject.termEnum]}
          </Badge>
        </div>

        <CardTitle className="flex items-center gap-2.5 text-lg">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <BookOpen className="size-4" />
          </div>
          <span className="line-clamp-1">{subject.name}</span>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <CardDescription className="line-clamp-2 min-h-10">
          {subject.description || 'No description provided for this subject.'}
        </CardDescription>
      </CardContent>

      <CardFooter className="border-t bg-muted/15 pt-3.5">
        <Button
          variant="ghost"
          className="w-full justify-between text-primary hover:bg-primary/10 hover:text-primary"
          onClick={() => onSelect(subject)}
        >
          <span>View Lessons</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}
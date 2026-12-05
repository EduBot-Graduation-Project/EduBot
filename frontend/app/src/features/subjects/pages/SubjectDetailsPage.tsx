import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
} from 'lucide-react';

import { formatGradeLabel } from '@/features/classrooms/components/ClassroomFormDialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button, buttonVariants } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { cn } from '@/shared/lib/utils';
import {
  LESSON_STATUS_CONFIG,
  resolveLessonFileUrl,
  TERM_LABELS,
} from '../components/subject.constants';
import { useSubjectDetails } from '../hooks/useSubjects';

export function SubjectDetailsPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { data: subject, isLoading } = useSubjectDetails(subjectId ?? null);

  const lessons = subject?.lessons ?? [];
  const readyCount = lessons.filter(
    (l) => l.lessonStatusEnum === 'Ready',
  ).length;
  const pendingCount = lessons.length - readyCount;

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/subjects')}
          className="-ml-2 text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to Subjects
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : !subject ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="size-10 text-muted-foreground" />
            <h2 className="mt-3 text-lg font-semibold">Subject not found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The subject you are looking for does not exist or was removed.
            </p>
            <Button
              className="mt-4"
              onClick={() => navigate('/admin/subjects')}
            >
              Return to Subjects
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Hero Header Card */}
          <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-background">
            <CardHeader className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-primary/20 bg-primary/15 text-primary hover:bg-primary/20">
                      {formatGradeLabel(subject.gradeLevelEnum)}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                    >
                      {TERM_LABELS[subject.termEnum]}
                    </Badge>
                  </div>

                  <CardTitle className="text-2xl font-bold tracking-tight">
                    {subject.name}
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-sm text-foreground/75">
                    {subject.description ||
                      'No description provided for this subject.'}
                  </CardDescription>
                </div>
              </div>

              {/* Quick Stats Pills */}
              <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0 sm:gap-3">
                <div className="flex items-center gap-2 rounded-xl border bg-background/80 px-2.5 py-2 backdrop-blur-xs sm:px-3.5 sm:py-2.5">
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

                <div className="flex items-center gap-2 rounded-xl border bg-background/80 px-2.5 py-2 backdrop-blur-xs sm:px-3.5 sm:py-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 sm:size-8">
                    <CheckCircle2 className="size-3.5 sm:size-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground sm:text-xs">
                      Ready
                    </p>
                    <p className="text-sm font-bold">{readyCount}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border bg-background/80 px-2.5 py-2 backdrop-blur-xs sm:px-3.5 sm:py-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 sm:size-8">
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

          {/* Lessons Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <span>Curriculum Lessons</span>
                  <Badge variant="secondary" className="font-mono">
                    {lessons.length}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Ordered PDF lessons uploaded for this subject.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              {lessons.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/10 py-14 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FileText className="size-6" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    No lessons uploaded yet
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    This subject was created without PDF lessons.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile View: Compact Stacked Cards */}
                  <div className="space-y-3 md:hidden">
                    {lessons.map((lesson) => {
                      const statusStyle =
                        LESSON_STATUS_CONFIG[lesson.lessonStatusEnum];
                      return (
                        <div
                          key={lesson.id}
                          className="space-y-3 rounded-xl border bg-card p-3.5 shadow-2xs"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs font-semibold text-muted-foreground">
                              {lesson.orderIndex}
                            </span>
                            <p className="line-clamp-2 text-sm font-medium text-foreground">
                              {lesson.title}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t pt-2.5">
                            <Badge
                              variant="outline"
                              className={cn(
                                'gap-1.5 text-xs font-medium',
                                statusStyle.className,
                              )}
                            >
                              {lesson.lessonStatusEnum === 'Processing' ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <span
                                  className={cn(
                                    'size-1.5 rounded-full',
                                    statusStyle.dotClassName,
                                  )}
                                />
                              )}
                              {statusStyle.label}
                            </Badge>

                            <a
                              href={resolveLessonFileUrl(lesson.fileUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                buttonVariants({
                                  variant: 'outline',
                                  size: 'sm',
                                }),
                                'h-8 border-primary/25 text-xs text-primary hover:bg-primary hover:text-primary-foreground',
                              )}
                            >
                              Open PDF
                              <ExternalLink className="ml-1.5 size-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop View: Full Table */}
                  <div className="hidden overflow-hidden rounded-xl border md:block">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow>
                          <TableHead className="w-16 text-center">#</TableHead>
                          <TableHead>Lesson Title</TableHead>
                          <TableHead className="w-40">AI Status</TableHead>
                          <TableHead className="w-36 text-right">
                            Document
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lessons.map((lesson) => {
                          const statusStyle =
                            LESSON_STATUS_CONFIG[lesson.lessonStatusEnum];
                          return (
                            <TableRow
                              key={lesson.id}
                              className="transition-colors hover:bg-primary/[0.03]"
                            >
                              <TableCell className="text-center">
                                <span className="inline-flex size-7 items-center justify-center rounded-md bg-muted font-mono text-xs font-semibold text-muted-foreground">
                                  {lesson.orderIndex}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                                    <FileText className="size-4" />
                                  </div>
                                  <span className="font-medium text-foreground">
                                    {lesson.title}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    'gap-1.5 font-medium',
                                    statusStyle.className,
                                  )}
                                >
                                  {lesson.lessonStatusEnum === 'Processing' ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : (
                                    <span
                                      className={cn(
                                        'size-1.5 rounded-full',
                                        statusStyle.dotClassName,
                                      )}
                                    />
                                  )}
                                  {statusStyle.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <a
                                  href={resolveLessonFileUrl(lesson.fileUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={cn(
                                    buttonVariants({
                                      variant: 'outline',
                                      size: 'sm',
                                    }),
                                    'border-primary/25 text-primary hover:bg-primary hover:text-primary-foreground',
                                  )}
                                >
                                  Open PDF
                                  <ExternalLink className="ml-1.5 size-3.5" />
                                </a>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
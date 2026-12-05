import { ExternalLink, FileText, Loader2 } from 'lucide-react';

import { EmptyState } from '@/shared/components/common/EmptyState';
import { Badge } from '@/shared/components/ui/badge';
import { buttonVariants } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { cn } from '@/shared/utils/cn.util';
import type { Lesson } from '../types/subject.types';
import {
  LESSON_STATUS_CONFIG,
  resolveLessonFileUrl,
} from './subject.constants';

interface SubjectLessonsSectionProps {
  lessons: Lesson[];
}

export function SubjectLessonsSection({ lessons }: SubjectLessonsSectionProps) {
  return (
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
          <EmptyState
            icon={FileText}
            title="No lessons uploaded yet"
            description="This subject was created without PDF lessons."
          />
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
  );
}
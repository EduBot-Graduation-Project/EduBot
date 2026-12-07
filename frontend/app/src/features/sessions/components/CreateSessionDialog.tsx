import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { AlertCircle, BookOpen, FileText, Loader2, School } from 'lucide-react';

import { useClassrooms } from '@/features/classrooms/hooks/useClassroom';
import { TERM_LABELS } from '@/features/subjects/components/subject.constants';
import {
  useSubjectDetails,
  useSubjects,
} from '@/features/subjects/hooks/useSubjects';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { SelectItem } from '@/shared/components/ui/select';
import { formatGradeLabel } from '@/shared/utils/grade';
import { useCreateSession } from '../hooks/useSessions';
import {
  createSessionSchema,
  type CreateSessionFormValues,
} from '../schemas/session.schema';
import { SessionSelectField } from './SessionSelectField';

interface CreateSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busyClassroomIds: Set<string>;
  defaultClassroomId?: string;
}

export function CreateSessionDialog({
  open,
  onOpenChange,
  busyClassroomIds,
  defaultClassroomId = '',
}: CreateSessionDialogProps) {
  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<CreateSessionFormValues>({
    resolver: zodResolver(createSessionSchema),
    defaultValues: {
      classroomId: defaultClassroomId,
      subjectId: '',
      lessonId: '',
    },
  });

  const classroomId = useWatch({ control, name: 'classroomId' });
  const subjectId = useWatch({ control, name: 'subjectId' });
  const lessonId = useWatch({ control, name: 'lessonId' });

  const { data: classrooms = [], isLoading: loadingClassrooms } =
    useClassrooms();

  const selectedClassroom = useMemo(
    () => classrooms.find((c) => c.id === classroomId),
    [classrooms, classroomId],
  );

  const { data: subjects = [], isLoading: loadingSubjects } = useSubjects(
    selectedClassroom
      ? { gradeLevelEnum: selectedClassroom.gradeLevelEnum }
      : undefined,
  );

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId),
    [subjects, subjectId],
  );

  const { data: subjectDetails, isLoading: loadingLessons } = useSubjectDetails(
    subjectId || null,
  );

  const lessons = useMemo(
    () => subjectDetails?.lessons ?? [],
    [subjectDetails],
  );

  const selectedLesson = useMemo(
    () => lessons.find((l) => l.id === lessonId),
    [lessons, lessonId],
  );

  const createSession = useCreateSession();

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset({ classroomId: defaultClassroomId, subjectId: '', lessonId: '' });
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = (values: CreateSessionFormValues) => {
    createSession.mutate(
      { classroomId: values.classroomId, lessonId: values.lessonId },
      { onSuccess: () => handleClose(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Start New Live Session</DialogTitle>
          <DialogDescription>
            Assign a lesson to an available classroom. Subjects are filtered
            automatically to match the classroom grade level.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <SessionSelectField
            icon={School}
            label="Classroom"
            value={classroomId}
            displayValue={
              selectedClassroom
                ? `${selectedClassroom.name} (${formatGradeLabel(selectedClassroom.gradeLevelEnum)})`
                : undefined
            }
            placeholder="Select an available classroom"
            disabled={loadingClassrooms}
            error={errors.classroomId?.message}
            onValueChange={(val) => {
              setValue('classroomId', val, { shouldValidate: true });
              setValue('subjectId', '');
              setValue('lessonId', '');
            }}
          >
            {classrooms.map((c) => {
              const isBusy = busyClassroomIds.has(c.id);
              return (
                <SelectItem key={c.id} value={c.id} disabled={isBusy}>
                  <div className="flex w-full items-center justify-between gap-2">
                    <span>
                      {c.name} ({formatGradeLabel(c.gradeLevelEnum)})
                    </span>
                    {isBusy && (
                      <Badge variant="secondary" className="text-[10px]">
                        In Session
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              );
            })}
          </SessionSelectField>

          <SessionSelectField
            icon={BookOpen}
            label="Subject"
            value={subjectId}
            displayValue={
              selectedSubject
                ? `${selectedSubject.name} — ${TERM_LABELS[selectedSubject.termEnum]}`
                : undefined
            }
            placeholder={
              !selectedClassroom
                ? 'Select a classroom first'
                : loadingSubjects
                  ? 'Loading subjects...'
                  : subjects.length === 0
                    ? 'No subjects found for this grade'
                    : 'Select a subject'
            }
            disabled={!selectedClassroom || loadingSubjects}
            error={errors.subjectId?.message}
            onValueChange={(val) => {
              setValue('subjectId', val, { shouldValidate: true });
              setValue('lessonId', '');
            }}
          >
            {subjects.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} — {TERM_LABELS[s.termEnum]}
              </SelectItem>
            ))}
          </SessionSelectField>

          <SessionSelectField
            icon={FileText}
            label="Lesson"
            value={lessonId}
            displayValue={
              selectedLesson
                ? `#${selectedLesson.orderIndex} — ${selectedLesson.title}`
                : undefined
            }
            placeholder={
              !subjectId
                ? 'Select a subject first'
                : loadingLessons
                  ? 'Loading lessons...'
                  : lessons.length === 0
                    ? 'No lessons uploaded in this subject'
                    : 'Select a lesson'
            }
            disabled={!subjectId || loadingLessons}
            error={errors.lessonId?.message}
            onValueChange={(val) =>
              setValue('lessonId', val, { shouldValidate: true })
            }
          >
            {lessons.map((lesson) => {
              const isFailed = lesson.lessonStatusEnum === 'Failed';
              return (
                <SelectItem
                  key={lesson.id}
                  value={lesson.id}
                  disabled={isFailed}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate">
                      #{lesson.orderIndex} — {lesson.title}
                    </span>
                    <Badge
                      variant={
                        lesson.lessonStatusEnum === 'Ready'
                          ? 'default'
                          : isFailed
                            ? 'destructive'
                            : 'secondary'
                      }
                      className="shrink-0 text-[10px]"
                    >
                      {lesson.lessonStatusEnum}
                    </Badge>
                  </div>
                </SelectItem>
              );
            })}
          </SessionSelectField>

          {lessonId && (
            <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                If the selected lesson is still <strong>Uploaded</strong>, the
                AI pipeline will automatically process it and mark the session
                as <strong>Preparing</strong> until ready.
              </span>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
              disabled={createSession.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createSession.isPending || !lessonId}
            >
              {createSession.isPending && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              Create Session
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
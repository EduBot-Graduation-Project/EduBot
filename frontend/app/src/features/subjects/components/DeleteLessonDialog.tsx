import { Loader2 } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useDeleteLesson } from '../hooks/useSubjects';
import type { Lesson } from '../types/subject.types';

interface DeleteLessonDialogProps {
  subjectId: string;
  lesson: Lesson | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteLessonDialog({
  subjectId,
  lesson,
  onOpenChange,
}: DeleteLessonDialogProps) {
  const { mutate: deleteLesson, isPending } = useDeleteLesson(subjectId);

  const handleConfirm = () => {
    if (!lesson) return;
    deleteLesson(lesson.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog
      open={Boolean(lesson)}
      onOpenChange={(open) => {
        if (!isPending) onOpenChange(open);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Lesson</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-foreground">
              {lesson?.title}
            </span>
            ? This will permanently remove the PDF file and any generated AI
            content.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Delete Lesson
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
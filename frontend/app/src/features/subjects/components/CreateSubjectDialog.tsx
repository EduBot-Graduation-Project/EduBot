import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileUp, Trash2 } from 'lucide-react';

import { formatGradeLabel } from '@/features/classrooms/components/ClassroomFormDialog';
import { GRADE_LEVELS } from '@/features/classrooms/types/classroom.types';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { useCreateSubject } from '../hooks/useSubjects';
import {
  createSubjectSchema,
  type CreateSubjectFormValues,
} from '../schemas/subject.schema';
import { TERM_VALUES } from '../types/subject.types';
import { formatFileSize, TERM_LABELS } from './subject.constants';

interface CreateSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateSubjectDialog({
  open,
  onOpenChange,
}: CreateSubjectDialogProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const createMutation = useCreateSubject();

  const form = useForm<CreateSubjectFormValues>({
    resolver: zodResolver(createSubjectSchema),
    defaultValues: {
      name: '',
      description: '',
      gradeLevelEnum: 'Grade12',
      termEnum: 'FirstTerm',
      files: [],
    },
  });

  const selectedFiles = form.watch('files');

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      form.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const current = form.getValues('files');
    const incoming = Array.from(fileList);
    form.setValue('files', [...current, ...incoming], {
      shouldValidate: true,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (indexToRemove: number) => {
    const current = form.getValues('files');
    form.setValue(
      'files',
      current.filter((_, idx) => idx !== indexToRemove),
      { shouldValidate: true },
    );
  };

  const onSubmit = (values: CreateSubjectFormValues) => {
    createMutation.mutate(values, {
      onSuccess: () => handleOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Subject</DialogTitle>
          <DialogDescription>
            Create a curriculum subject and optionally upload its PDF lessons in
            order.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="subject-name">Subject Name</FieldLabel>
                <Input
                  id="subject-name"
                  placeholder="e.g. History"
                  disabled={createMutation.isPending}
                  {...field}
                />
                {fieldState.error && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="gradeLevelEnum"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Grade Level</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={createMutation.isPending}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade">
                        {field.value ? formatGradeLabel(field.value) : undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {GRADE_LEVELS.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {formatGradeLabel(grade)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="termEnum"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Term</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={createMutation.isPending}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select term">
                        {field.value ? TERM_LABELS[field.value] : undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TERM_VALUES.map((term) => (
                        <SelectItem key={term} value={term}>
                          {TERM_LABELS[term]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="subject-description">
                  Description (Optional)
                </FieldLabel>
                <Textarea
                  id="subject-description"
                  placeholder="Brief overview of the subject..."
                  rows={3}
                  disabled={createMutation.isPending}
                  {...field}
                />
                {fieldState.error && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="files"
            render={({ fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Lesson PDFs (Optional)</FieldLabel>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  className="hidden"
                  disabled={createMutation.isPending}
                  onChange={(e) => handleFilesSelected(e.target.files)}
                />
                <button
                  type="button"
                  disabled={createMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-5 text-center transition-colors hover:bg-muted/60 disabled:opacity-50"
                >
                  <FileUp className="size-5 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    Click to select PDF lessons
                  </span>
                  <span className="text-xs text-muted-foreground">
                    File order determines lesson sequence (max 500 MB total)
                  </span>
                </button>

                {selectedFiles.length > 0 && (
                  <ul className="mt-2 space-y-2 rounded-lg border bg-background p-2.5">
                    {selectedFiles.map((file, index) => (
                      <li
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-mono font-semibold text-primary">
                            #{index + 1}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {file.name}
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            ({formatFileSize(file.size)})
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={createMutation.isPending}
                          onClick={() => handleRemoveFile(index)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}

                {fieldState.error && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending
                ? selectedFiles.length > 0
                  ? 'Uploading Lessons...'
                  : 'Creating...'
                : selectedFiles.length > 0
                  ? `Create with ${selectedFiles.length} Lesson(s)`
                  : 'Create Subject'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
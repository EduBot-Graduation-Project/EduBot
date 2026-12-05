import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { FileText, Loader2, Plus, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useAddLessons } from '../hooks/useSubjects';
import { formatFileSize } from './subject.constants';

interface AddLessonDialogProps {
  subjectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddLessonDialog({
  subjectId,
  open,
  onOpenChange,
}: AddLessonDialogProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { mutate: addLessons, isPending } = useAddLessons(subjectId);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !isPending) {
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
    onOpenChange(nextOpen);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const incomingFiles = Array.from(e.target.files ?? []);
    if (incomingFiles.length === 0) return;

    const validPdfs = incomingFiles.filter(
      (file) =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf'),
    );

    if (validPdfs.length !== incomingFiles.length) {
      toast.error('Only PDF files are supported. Non-PDF files were skipped.');
    }

    if (validPdfs.length > 0) {
      setSelectedFiles((prev) => {
        const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
        const uniqueNew = validPdfs.filter(
          (f) => !existingKeys.has(`${f.name}-${f.size}`),
        );
        return [...prev, ...uniqueNew];
      });
    }

    e.target.value = '';
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    addLessons(selectedFiles, {
      onSuccess: () => {
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Lessons</DialogTitle>
          <DialogDescription>
            Select one or more PDF lesson files. Each filename will be used as
            the lesson title and appended in the selected order.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handleFileChange}
            disabled={isPending}
            className="hidden"
          />

          {selectedFiles.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isPending}
              className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <div className="mb-2.5 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Upload className="size-5" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Click to select PDF files
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                You can select multiple PDF documents at once
              </p>
            </button>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedFiles.length} PDF file
                  {selectedFiles.length === 1 ? '' : 's'} selected
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7 text-xs"
                >
                  <Plus className="mr-1 size-3.5" />
                  Add More
                </Button>
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${file.size}`}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs font-semibold text-muted-foreground">
                        {index + 1}
                      </span>
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                        <FileText className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isPending}
                      onClick={() => removeFile(index)}
                      aria-label={`Remove ${file.name}`}
                      className="size-7 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={selectedFiles.length === 0 || isPending}
            >
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Upload{' '}
              {selectedFiles.length > 0
                ? `${selectedFiles.length} Lesson${selectedFiles.length === 1 ? '' : 's'}`
                : 'Lessons'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
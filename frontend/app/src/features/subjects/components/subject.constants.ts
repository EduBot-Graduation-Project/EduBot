import type { LessonStatus, TermEnum } from '../types/subject.types';

export const TERM_LABELS: Record<TermEnum, string> = {
  FirstTerm: 'First Term',
  SecondTerm: 'Second Term',
};

export const LESSON_STATUS_CONFIG: Record<
  LessonStatus,
  { label: string; className: string; dotClassName: string }
> = {
  Uploaded: {
    label: 'Uploaded',
    className: 'bg-secondary text-secondary-foreground border-border',
    dotClassName: 'bg-muted-foreground',
  },
  Processing: {
    label: 'Processing',
    className: 'bg-muted text-foreground border-border',
    dotClassName: 'bg-primary',
  },
  Ready: {
    label: 'Ready',
    className: 'bg-primary/10 text-primary border-primary/25',
    dotClassName: 'bg-primary',
  },
  Failed: {
    label: 'Failed',
    className: 'bg-destructive/15 text-destructive border-destructive/30',
    dotClassName: 'bg-destructive',
  },
};

export function resolveLessonFileUrl(fileUrl: string): string {
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5019/api';
  const serverOrigin = apiBase.replace(/\/api\/?$/, '');
  const cleanPath = fileUrl.replace(/^\/+/, '');
  const storagePath = cleanPath.startsWith('edubot-storage/')
    ? cleanPath
    : `edubot-storage/${cleanPath}`;

  return `${serverOrigin}/${storagePath}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
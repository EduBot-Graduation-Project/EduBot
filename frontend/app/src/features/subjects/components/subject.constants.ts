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
    className:
      'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25',
    dotClassName: 'bg-sky-500',
  },
  Processing: {
    label: 'Processing',
    className:
      'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
    dotClassName: 'bg-amber-500',
  },
  Ready: {
    label: 'Ready',
    className:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    dotClassName: 'bg-emerald-500',
  },
  Failed: {
    label: 'Failed',
    className:
      'bg-destructive/15 text-destructive border-destructive/30',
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
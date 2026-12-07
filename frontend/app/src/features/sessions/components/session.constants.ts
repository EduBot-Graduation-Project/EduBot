import type { SessionStateEnum } from '../types/session.types';

export interface SessionStateMeta {
  label: string;
  description: string;
  badgeVariant: 'default' | 'secondary' | 'outline' | 'destructive';
  dotClassName: string;
}

export const SESSION_STATE_META: Record<SessionStateEnum, SessionStateMeta> = {
  Preparing: {
    label: 'Preparing AI Content',
    description: 'AI is processing the lesson PDF. Ready shortly.',
    badgeVariant: 'secondary',
    dotClassName: 'bg-amber-500 animate-pulse',
  },
  Ready: {
    label: 'Ready to Start',
    description: 'Lesson content is processed and waiting to begin.',
    badgeVariant: 'outline',
    dotClassName: 'bg-primary',
  },
  Explaining: {
    label: 'Explaining Live',
    description: 'Robot is actively presenting the lesson in class.',
    badgeVariant: 'default',
    dotClassName: 'bg-emerald-500 animate-pulse',
  },
  Paused: {
    label: 'Paused',
    description: 'Lesson playback is temporarily paused.',
    badgeVariant: 'secondary',
    dotClassName: 'bg-muted-foreground',
  },
  Completed: {
    label: 'Completed',
    description: 'Session has concluded.',
    badgeVariant: 'outline',
    dotClassName: 'bg-muted-foreground',
  },
};

export const ACTIVE_SESSION_STATES: SessionStateEnum[] = [
  'Preparing',
  'Ready',
  'Explaining',
  'Paused',
];
export const SESSION_STATES = [
  'Preparing',
  'Ready',
  'Explaining',
  'Paused',
  'Completed',
] as const;

export type SessionStateEnum = (typeof SESSION_STATES)[number];

export interface ActiveSession {
  sessionId: string;
  classroomId: string;
  classroomName: string;
  lessonId: string;
  lessonTitle: string;
  sessionStateEnum: SessionStateEnum;
  currentChunkOrder: number;
}

export interface CreateSessionRequest {
  classroomId: string;
  lessonId: string;
}

export interface CreateSessionResponse {
  sessionId: string;
  sessionStateEnum: SessionStateEnum;
}
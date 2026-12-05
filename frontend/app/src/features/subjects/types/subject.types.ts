import type { GradeLevel } from '@/shared/utils/grade';

export const TERM_VALUES = ['FirstTerm', 'SecondTerm'] as const;
export type TermEnum = (typeof TERM_VALUES)[number];

export const LESSON_STATUS_VALUES = [
  'Uploaded',
  'Processing',
  'Ready',
  'Failed',
] as const;
export type LessonStatus = (typeof LESSON_STATUS_VALUES)[number];

export interface Subject {
  id: string;
  name: string;
  description: string | null;
  gradeLevelEnum: GradeLevel;
  termEnum: TermEnum;
}

export interface Lesson {
  id: string;
  title: string;
  orderIndex: number;
  lessonStatusEnum: LessonStatus;
  fileUrl: string;
}

export interface SubjectDetails extends Subject {
  lessons: Lesson[];
}

export interface SubjectsFilters {
  gradeLevelEnum?: GradeLevel;
  termEnum?: TermEnum;
}

export interface CreateSubjectPayload {
  name: string;
  description?: string;
  gradeLevelEnum: GradeLevel;
  termEnum: TermEnum;
  files: File[];
}

export interface AddLessonsPayload {
  subjectId: string;
  files: File[];
}
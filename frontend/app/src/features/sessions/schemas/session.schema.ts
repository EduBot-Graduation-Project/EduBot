import { z } from 'zod';

export const createSessionSchema = z.object({
  classroomId: z.string().min(1, 'Please select a classroom'),
  subjectId: z.string().min(1, 'Please select a subject'),
  lessonId: z.string().min(1, 'Please select a lesson'),
});

export type CreateSessionFormValues = z.infer<typeof createSessionSchema>;
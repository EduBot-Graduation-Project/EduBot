import { z } from 'zod';

import { GRADE_LEVELS } from '@/features/classrooms/types/classroom.types';
import { TERM_VALUES } from '../types/subject.types';

export const MAX_TOTAL_UPLOAD_BYTES = 500 * 1024 * 1024; // 500 MB

export const createSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Subject name must be at least 2 characters.')
    .max(100, 'Subject name must be at most 100 characters.'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters.')
    .optional(),
  gradeLevelEnum: z.enum(GRADE_LEVELS, {
    message: 'Please select a grade level.',
  }),
  termEnum: z.enum(TERM_VALUES, {
    message: 'Please select a term.',
  }),
  files: z
    .array(z.instanceof(File))
    .refine(
      (files) =>
        files.every(
          (file) =>
            file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf'),
        ),
      'Only PDF files are allowed.',
    )
    .refine(
      (files) =>
        files.reduce((total, file) => total + file.size, 0) <=
        MAX_TOTAL_UPLOAD_BYTES,
      'Total upload size must not exceed 500 MB.',
    ),
});

export type CreateSubjectFormValues = z.infer<typeof createSubjectSchema>;
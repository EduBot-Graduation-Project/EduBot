import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { ApiError } from '@/shared/lib/api-client';
import { subjectApi } from '../api/subject.api';
import type {
  CreateSubjectPayload,
  SubjectsFilters,
} from '../types/subject.types';

export const SUBJECTS_QUERY_KEY = ['subjects'] as const;

export function useSubjects(filters?: SubjectsFilters) {
  return useQuery({
    queryKey: [
      ...SUBJECTS_QUERY_KEY,
      filters?.gradeLevelEnum ?? 'ALL_GRADES',
      filters?.termEnum ?? 'ALL_TERMS',
    ],
    queryFn: () => subjectApi.getAll(filters),
  });
}

export function useSubjectDetails(subjectId: string | null) {
  return useQuery({
    queryKey: [...SUBJECTS_QUERY_KEY, 'detail', subjectId],
    queryFn: () => subjectApi.getById(subjectId!),
    enabled: Boolean(subjectId),
  });
}

export function useCreateSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSubjectPayload) => subjectApi.create(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: SUBJECTS_QUERY_KEY });
      toast.success(
        variables.files.length > 0
          ? `Subject created with ${variables.files.length} lesson(s).`
          : 'Subject created successfully.',
      );
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Failed to create subject.';
      toast.error(message);
    },
  });
}

export function useAddLessons(subjectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: File[]) => subjectApi.addLessons({ subjectId, files }),
    onSuccess: (createdLessons) => {
      queryClient.invalidateQueries({
        queryKey: [...SUBJECTS_QUERY_KEY, 'detail', subjectId],
      });
      toast.success(
        createdLessons.length === 1
          ? `Lesson "${createdLessons[0].title}" added successfully.`
          : `${createdLessons.length} lessons added successfully.`,
      );
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError ? error.message : 'Failed to add lessons.';
      toast.error(message);
    },
  });
}

export function useDeleteLesson(subjectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonId: string) => subjectApi.deleteLesson(lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...SUBJECTS_QUERY_KEY, 'detail', subjectId],
      });
      toast.success('Lesson deleted successfully.');
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Failed to delete lesson.';
      toast.error(message);
    },
  });
}
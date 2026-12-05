import { apiClient } from '@/shared/lib/api-client';
import type {
  AddLessonPayload,
  CreateSubjectPayload,
  Lesson,
  Subject,
  SubjectDetails,
  SubjectsFilters,
} from '../types/subject.types';

function buildSubjectsQuery(filters?: SubjectsFilters): string {
  const params = new URLSearchParams();
  if (filters?.gradeLevelEnum) {
    params.set('gradeLevelEnum', filters.gradeLevelEnum);
  }
  if (filters?.termEnum) {
    params.set('termEnum', filters.termEnum);
  }
  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

function buildSubjectFormData(payload: CreateSubjectPayload): FormData {
  const formData = new FormData();
  formData.append('name', payload.name);

  if (payload.description?.trim()) {
    formData.append('description', payload.description.trim());
  }

  formData.append('gradeLevelEnum', payload.gradeLevelEnum);
  formData.append('termEnum', payload.termEnum);

  payload.files.forEach((file) => {
    formData.append('files', file);
  });

  return formData;
}

function buildLessonFormData(payload: AddLessonPayload): FormData {
  const formData = new FormData();
  formData.append('subjectId', payload.subjectId);
  formData.append('file', payload.file);
  return formData;
}

export const subjectApi = {
  getAll: (filters?: SubjectsFilters) =>
    apiClient.get<Subject[]>(`/subjects${buildSubjectsQuery(filters)}`),

  getById: (id: string) =>
    apiClient.get<SubjectDetails>(`/subjects/${id}`),

  create: (payload: CreateSubjectPayload) => {
    if (payload.files.length > 0) {
      return apiClient.post<Subject>(
        '/subjects/with-lessons',
        buildSubjectFormData(payload),
      );
    }

    return apiClient.post<Subject>('/subjects', {
      name: payload.name,
      description: payload.description?.trim() || undefined,
      gradeLevelEnum: payload.gradeLevelEnum,
      termEnum: payload.termEnum,
    });
  },

  addLesson: (payload: AddLessonPayload) =>
    apiClient.post<Lesson>('/lessons', buildLessonFormData(payload)),

  deleteLesson: (lessonId: string) =>
    apiClient.delete<null>(`/lessons/${lessonId}`),
};
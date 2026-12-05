
import {type  GradeLevel } from '@/shared/utils/grade';
export interface Classroom {
  id: string;
  gradeLevelEnum: GradeLevel;
  name: string;
}

export interface CreateClassroomPayload {
  gradeLevelEnum: GradeLevel;
  name: string;
}

export interface UpdateClassroomPayload {
  gradeLevelEnum: GradeLevel;
  name: string;
}
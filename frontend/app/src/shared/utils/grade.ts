export const GRADE_LEVELS = [
  'Grade1',
  'Grade2',
  'Grade3',
  'Grade4',
  'Grade5',
  'Grade6',
  'Grade7',
  'Grade8',
  'Grade9',
  'Grade10',
  'Grade11',
  'Grade12',
] as const;

export type GradeLevel = (typeof GRADE_LEVELS)[number];

export function formatGradeLabel(grade: GradeLevel | string): string {
  return grade.replace(/^Grade(\d+)$/, 'Grade $1');
}
export interface LastFinishedSession {
  id: string;
  lessonTitle: string;
  classroomName: string;
  completedAt: string;
}

export type SessionsChartData = Record<
  'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday',
  number
>;

export interface DashboardOverview {
  studentsCount: number;
  classroomCount: number;
  completedSessionsCount: number;
  lastFinishedSessionsList: LastFinishedSession[];
  sessionsChart: SessionsChartData;
}
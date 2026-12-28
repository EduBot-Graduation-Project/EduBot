import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { CheckCircle2, School, Users } from 'lucide-react';
import type { DashboardOverview } from '../types/overview.types';

interface OverviewStatsProps {
  data?: DashboardOverview;
  isLoading: boolean;
}

export function OverviewStats({ data, isLoading }: OverviewStatsProps) {
  const stats = [
    {
      title: 'Total Students',
      value: data?.studentsCount ?? 0,
      description: 'Registered across all classrooms',
      icon: Users,
    },
    {
      title: 'Classrooms',
      value: data?.classroomCount ?? 0,
      description: 'Active school classrooms',
      icon: School,
    },
    {
      title: 'Completed Sessions',
      value: data?.completedSessionsCount ?? 0,
      description: 'Finished EduBot lessons',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title} className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <stat.icon className="size-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">
                {stat.value.toLocaleString()}
              </div>
            )}
            <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
import { PageHeader } from '@/shared/components/common/PageHeader';
import { Button } from '@/shared/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { OverviewStats } from '../components/OverviewStats';
import { RecentSessionsCard } from '../components/RecentSessionsCard';
import { SessionsWeeklyChart } from '../components/SessionsWeeklyChart';
import { useOverview } from '../hooks/useOverview';

export default function Overview() {
  const { data, isLoading, isFetching, isError, refetch } = useOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Monitor EduBot classrooms, students, and completed lesson activity."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`mr-2 size-4 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
        }
      />

      {isError && (
        <div className="flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <span>Failed to load dashboard overview data.</span>
          <Button variant="ghost" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      <OverviewStats data={data} isLoading={isLoading} />

      <div className="grid gap-6 lg:grid-cols-12">
        <SessionsWeeklyChart
          chartData={data?.sessionsChart}
          isLoading={isLoading}
        />
        <RecentSessionsCard
          sessions={data?.lastFinishedSessionsList}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
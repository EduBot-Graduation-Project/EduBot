import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/components/ui/chart';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import type { SessionsChartData } from '../types/overview.types';

const DAY_ORDER: Array<keyof SessionsChartData> = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const chartConfig = {
  sessions: {
    label: 'Sessions',
    color: 'var(--primary)',
  },
} satisfies ChartConfig;

interface SessionsWeeklyChartProps {
  chartData?: SessionsChartData;
  isLoading: boolean;
}

export function SessionsWeeklyChart({
  chartData,
  isLoading,
}: SessionsWeeklyChartProps) {
  const data = DAY_ORDER.map((day) => ({
    day: day.slice(0, 3),
    sessions: chartData?.[day] ?? 0,
  }));

  const totalWeek = data.reduce((sum, item) => sum + item.sessions, 0);

  return (
    <Card className="lg:col-span-7">
      <CardHeader>
        <CardTitle>Completed Sessions (Last 7 Days)</CardTitle>
        <CardDescription>
          {isLoading
            ? 'Loading weekly distribution...'
            : `${totalWeek} session${totalWeek === 1 ? '' : 's'} completed this week`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={data}
              margin={{ top: 12, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey="sessions"
                fill="var(--color-sessions)"
                radius={[6, 6, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
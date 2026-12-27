using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Contracts;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Dashboard.Features;

public record LastCompletedSessions(Guid Id, string LessonTitle, string ClassroomName, string CompletedAt);

public record DashboardOverviewDto(
    int StudentsCount,
    int ClassroomCount,
    int CompletedSessionsCount,
    List<LastCompletedSessions> LastFinishedSessionsList,
    Dictionary<DayOfWeek, int> SessionsChart
);

public record GetDashboardOverviewQuery : IRequest<Result<DashboardOverviewDto>>;

public class GetDashboardOverviewHandler(ApplicationDbContext context)
    : IRequestHandler<GetDashboardOverviewQuery, Result<DashboardOverviewDto>>
{
    public async Task<Result<DashboardOverviewDto>> Handle(GetDashboardOverviewQuery request,
        CancellationToken cancellationToken)
    {
        var studentsCount = await context.Students.CountAsync(cancellationToken);
        var classroomsCount = await context.Classrooms.CountAsync(cancellationToken);
        var completedSessionsCount =
            await context.Sessions.CountAsync(s => s.SessionStateEnum == SessionStateEnum.Completed, cancellationToken);

        var lastCompletedSessions = await (from s in context.Sessions
                where s.SessionStateEnum == SessionStateEnum.Completed
                orderby s.CompletedAt descending
                join l in context.Lessons on s.LessonId equals l.Id
                join c in context.Classrooms on s.ClassroomId equals c.Id
                select new LastCompletedSessions(s.Id, l.Title, c.Name, s.CompletedAt.ToString())).Take(5)
            .ToListAsync(cancellationToken);

        var startOfWeekDate = new DateTimeOffset(DateTimeOffset.UtcNow.Date.AddDays(-6), TimeSpan.Zero);
        
        var sessionsChart = await context.Sessions.Where(s =>
                s.SessionStateEnum == SessionStateEnum.Completed && s.CompletedAt >= startOfWeekDate)
            .GroupBy(s => s.CompletedAt.DayOfWeek).ToDictionaryAsync(g => g.Key, g => g.Count(), cancellationToken);

        var sessionsChartDictionary = new Dictionary<DayOfWeek, int>();

        for (var i = 0; i <= 6; i++)
        {
            var day = startOfWeekDate.AddDays(i).DayOfWeek;
            sessionsChartDictionary[day] = sessionsChart.GetValueOrDefault(day, 0);
        }

        var dashboardOverviewDto = new DashboardOverviewDto(studentsCount, classroomsCount, completedSessionsCount,
            lastCompletedSessions, sessionsChartDictionary);

        return Result<DashboardOverviewDto>.Success(dashboardOverviewDto);
    }
}
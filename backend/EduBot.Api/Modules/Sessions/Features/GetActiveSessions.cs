using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Contracts;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record GetActiveSessionsQuery : IRequest<Result<List<ActiveSessionDto>>>;

public record ActiveSessionDto(
    Guid SessionId,
    Guid ClassroomId,
    string ClassroomName,
    Guid LessonId,
    string LessonTitle,
    SessionStateEnum SessionStateEnum,
    int CurrentChunkOrder
);

public class GetActiveSessionsHandler(ApplicationDbContext context)
    : IRequestHandler<GetActiveSessionsQuery, Result<List<ActiveSessionDto>>>
{
    public async Task<Result<List<ActiveSessionDto>>> Handle(GetActiveSessionsQuery request,
        CancellationToken cancellationToken)
    {
        var sessions = await (
            from s in context.Sessions
            where s.SessionStateEnum != SessionStateEnum.Completed
            join c in context.Classrooms on s.ClassroomId equals c.Id
            join l in context.Lessons on s.LessonId equals l.Id
            select new ActiveSessionDto(
                s.Id, s.ClassroomId, c.Name, s.LessonId, l.Title, s.SessionStateEnum, s.CurrentChunkOrder
            )
        ).ToListAsync(cancellationToken);

        return Result<List<ActiveSessionDto>>.Success(sessions);
    }
}
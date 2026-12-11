using EduBot.Api.Infrastructure;
using EduBot.Api.Shared.Contracts;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record GetSessionQuery(Guid SessionId) : IRequest<Result<ActiveSessionDto>>;

public class GetSessionQueryValidator : AbstractValidator<GetSessionQuery>
{
    public GetSessionQueryValidator()
    {
        RuleFor(s => s.SessionId).NotEmpty();
    }
}

public class GetSessionHandler(ApplicationDbContext context)
    : IRequestHandler<GetSessionQuery, Result<ActiveSessionDto>>
{
    public async Task<Result<ActiveSessionDto>> Handle(
        GetSessionQuery request,
        CancellationToken cancellationToken
    )
    {
        var session = await context
            .Sessions.AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == request.SessionId, cancellationToken);

        if (session is null)
            return Result<ActiveSessionDto>.NotFound("The Session Not Exist");

        var classroom = await context
            .Classrooms.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == session.ClassroomId, cancellationToken);

        var lesson = await context
            .Lessons.AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == session.LessonId, cancellationToken);

        if (classroom is null || lesson is null)
            return Result<ActiveSessionDto>.NotFound("There Is Problem While Showing Session");

        var sessionDto = new ActiveSessionDto(
            session.Id,
            session.ClassroomId,
            classroom.Name,
            lesson.Id,
            lesson.Title,
            session.SessionStateEnum,
            session.CurrentChunkOrder
        );

        return Result<ActiveSessionDto>.Success(sessionDto, "Session Retrieved Successfully");
    }
}

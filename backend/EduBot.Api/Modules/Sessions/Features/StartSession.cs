using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Modules.Sessions.Events;
using EduBot.Api.Shared.Contracts;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record StartSessionCommand(Guid SessionId) : IRequest<Result<ActiveSessionDto>>;

public class StartSessionCommandValidator : AbstractValidator<StartSessionCommand>
{
    public StartSessionCommandValidator()
    {
        RuleFor(s => s.SessionId).NotEmpty();
    }
}

public class StartSessionHandler(ApplicationDbContext context, IPublisher publisher)
    : IRequestHandler<StartSessionCommand, Result<ActiveSessionDto>>
{
    public async Task<Result<ActiveSessionDto>> Handle(
        StartSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var session = await context.Sessions.FirstOrDefaultAsync(
            s => s.Id == request.SessionId,
            cancellationToken
        );

        if (session is null)
            return Result<ActiveSessionDto>.NotFound("The Session Not Exist");

        if (session.SessionStateEnum != SessionStateEnum.Ready)
            return Result<ActiveSessionDto>.Failure("Session Not Ready");

        var classroom = await context
            .Classrooms.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == session.ClassroomId, cancellationToken);

        var lesson = await context
            .Lessons.AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == session.LessonId, cancellationToken);

        if (classroom is null || lesson is null)
            return Result<ActiveSessionDto>.NotFound("There Is Problem While Start Session");

        var firstChunk = await context
            .LessonChunks.Include(lc => lc.LessonPage)
            .FirstOrDefaultAsync(
                lc => lc.OrderIndex == 1 && lc.LessonPage.LessonId == session.LessonId,
                cancellationToken
            );

        if (firstChunk is null)
            return Result<ActiveSessionDto>.Failure("No Chunks Available");

        session.CurrentChunkOrder = 1;
        session.SessionStateEnum = SessionStateEnum.Explaining;

        await context.SaveChangesAsync(cancellationToken);

        var sessionDto = new ActiveSessionDto(
            session.Id,
            session.ClassroomId,
            classroom.Name,
            lesson.Id,
            lesson.Title,
            session.SessionStateEnum,
            session.CurrentChunkOrder
        );

        var sessionUpdatedEvent = new SessionUpdatedEvent(sessionDto);

        await publisher.Publish(sessionUpdatedEvent);

        var chunk = new ClassroomChunkDto(
            firstChunk.BoardText,
            firstChunk.AudioUrl ?? "",
            firstChunk.ImageUrl ?? "",
            firstChunk.ChunkTypeEnum,
            firstChunk.EmotionTypeEnum,
            session.Id,
            firstChunk.LessonPage.PageNumber,
            firstChunk.LessonPage.Title
        );

        await publisher.Publish(new DeliverChunkEvent(session.ClassroomId, chunk));

        return Result<ActiveSessionDto>.Success(sessionDto, "Session Started Successfully");
    }
}

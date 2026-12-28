using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Modules.Sessions.Events;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record HandleAudioFinishedCommand(Guid SessionId) : IRequest;

public class HandleAudioFinishedHandler(ApplicationDbContext context, IPublisher publisher)
    : IRequestHandler<HandleAudioFinishedCommand>
{
    public async Task Handle(
        HandleAudioFinishedCommand request,
        CancellationToken cancellationToken
    )
    {
        var session = await context.Sessions.FirstOrDefaultAsync(
            s => s.Id == request.SessionId,
            cancellationToken
        );
        if (session is null)
            return;
        if (session.SessionStateEnum != SessionStateEnum.Explaining)
            return;

        int nextSessionChunkIndex = session.CurrentChunkOrder + 1;

        var nextSessionChunk = await context
            .LessonChunks.Include(lc => lc.LessonPage)
            .FirstOrDefaultAsync(
                lc =>
                    lc.LessonPage.LessonId == session.LessonId
                    && lc.OrderIndex == nextSessionChunkIndex,
                cancellationToken
            );

        if (nextSessionChunk is null)
        {
            session.SessionStateEnum = SessionStateEnum.Completed;
            session.CompletedAt = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            await publisher.Publish(
                new SessionEndedEvent(session.ClassroomId, session.Id),
                cancellationToken
            );

            var lesson = await context
                .Lessons.AsNoTracking()
                .FirstOrDefaultAsync(l => l.Id == session.LessonId);
            var classroom = await context
                .Classrooms.AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == session.ClassroomId);

            if (classroom is null || lesson is null)
                return;

            var activeSession = new ActiveSessionDto(
                session.Id,
                classroom.Id,
                classroom.Name,
                lesson.Id,
                lesson.Title,
                session.SessionStateEnum,
                session.CurrentChunkOrder
            );

            await publisher.Publish(new SessionUpdatedEvent(activeSession));

            return;
        }

        session.CurrentChunkOrder = nextSessionChunkIndex;

        await context.SaveChangesAsync(cancellationToken);

        var chunk = new ClassroomChunkDto(
            nextSessionChunk.BoardText,
            nextSessionChunk.AudioUrl ?? "",
            nextSessionChunk.ImageUrl ?? "",
            nextSessionChunk.ChunkTypeEnum,
            nextSessionChunk.EmotionTypeEnum,
            session.Id,
            nextSessionChunk.LessonPage.PageNumber,
            nextSessionChunk.LessonPage.Title
        );
        await publisher.Publish(
            new DeliverChunkEvent(session.ClassroomId, chunk),
            cancellationToken
        );
    }
}

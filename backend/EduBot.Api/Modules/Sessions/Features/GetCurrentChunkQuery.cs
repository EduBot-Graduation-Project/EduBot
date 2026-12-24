using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Modules.Sessions.Events;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record GetCurrentChunkQuery(Guid ClassroomId) : IRequest<ClassroomChunkDto?>;

public class GetCurrentChunkHandler(ApplicationDbContext context)
    : IRequestHandler<GetCurrentChunkQuery, ClassroomChunkDto?>
{
    public async Task<ClassroomChunkDto?> Handle(GetCurrentChunkQuery request, CancellationToken cancellationToken)
    {
        var session = await context.Sessions.AsNoTracking().FirstOrDefaultAsync(s =>
                s.ClassroomId == request.ClassroomId && s.SessionStateEnum == SessionStateEnum.Explaining,
            cancellationToken);

        if (session is null) return null;

        var currentChunk = session.CurrentChunkOrder;

        var lessonChunk = await context.LessonChunks.Include(c => c.LessonPage).AsNoTracking()
            .FirstOrDefaultAsync(lc => lc.LessonPage.LessonId == session.LessonId && lc.OrderIndex == currentChunk,
                cancellationToken);

        if (lessonChunk is null) return null;


        var classroomChunk = new ClassroomChunkDto(lessonChunk.BoardText, lessonChunk.AudioUrl ?? "",
            lessonChunk.ImageUrl ?? "",
            lessonChunk.ChunkTypeEnum, lessonChunk.EmotionTypeEnum, session.Id, lessonChunk.LessonPage.PageNumber,
            lessonChunk.LessonPage.Title);

        return classroomChunk;
    }
}
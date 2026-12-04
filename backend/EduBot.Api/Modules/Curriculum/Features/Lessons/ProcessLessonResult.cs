using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Entities;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Contracts;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Lessons;

public record ProcessLessonResultCommand(Guid LessonId, ApiResponse<ProcessLessonResultData> Payload)
    : IRequest<Result>;

public record ProcessLessonResultData(List<ProcessedPageDto> Pages);

public record ProcessedPageDto(
    int PageNumber,
    string Title,
    List<ProcessedChunkDto> Chunks);

public record ProcessedChunkDto(
    int OrderIndex,
    string SpeechText,
    string BoardText,
    ChunkTypeEnum ChunkTypeEnum,
    EmotionTypeEnum EmotionTypeEnum,
    string? AudioUrl,
    string? ImageUrl
);

public class ProcessLessonResultCommandValidator : AbstractValidator<ProcessLessonResultCommand>
{
    public ProcessLessonResultCommandValidator()
    {
        RuleFor(l => l.LessonId).NotEmpty();
        RuleFor(l => l.Payload).NotNull();
    }
}

public class
    ProcessLessonResultHandler(ApplicationDbContext context) : IRequestHandler<ProcessLessonResultCommand,
    Result>
{
    public async Task<Result> Handle(ProcessLessonResultCommand request, CancellationToken cancellationToken)
    {
        var lesson = await context.Lessons.FirstOrDefaultAsync(l => l.Id == request.LessonId, cancellationToken);
        if (lesson is null) return Result.NotFound("The Lesson Not Exist");
        if (lesson.LessonStatusEnum != LessonStatusEnum.Processing)
            return Result.Failure("There Is Issue While Processing Lesson");

        var sessions = await context.Sessions
            .Where(s => s.LessonId == request.LessonId && s.SessionStateEnum == SessionStateEnum.Preparing)
            .ToListAsync(cancellationToken);

        if (!request.Payload.IsSuccess)
        {
            lesson.LessonStatusEnum = LessonStatusEnum.Failed;
            context.Sessions.RemoveRange(sessions);
            await context.SaveChangesAsync(cancellationToken);
            return Result.Success("Request Done Successfully");
        }

        if (request.Payload.Data?.Pages is null || request.Payload.Data.Pages.Count == 0)
            return Result.Failure("There Is No Pages On The Request");
        foreach (var page in request.Payload.Data.Pages)
        {
            var lessonPage = new LessonPage
            {
                LessonId = request.LessonId,
                PageNumber = page.PageNumber,
                Title = page.Title,
                LessonChunks = page.Chunks.Select(c => new LessonChunk
                {
                    BoardText = c.BoardText,
                    SpeechText = c.SpeechText,
                    AudioUrl = c.AudioUrl,
                    ChunkTypeEnum = c.ChunkTypeEnum,
                    EmotionTypeEnum = c.EmotionTypeEnum,
                    ImageUrl = c.ImageUrl,
                    OrderIndex = c.OrderIndex
                }).ToList()
            };
            context.LessonPages.Add(lessonPage);
        }

        lesson.LessonStatusEnum = LessonStatusEnum.Ready;
        foreach (var session in sessions) session.SessionStateEnum = SessionStateEnum.Ready;

        await context.SaveChangesAsync(cancellationToken);

        return Result.Success("Lesson Processed Successfully");
    }
}
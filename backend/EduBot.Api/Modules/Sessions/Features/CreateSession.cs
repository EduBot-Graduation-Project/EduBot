using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Modules.Sessions.Entities;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Contracts;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Sessions.Features;

public record CreateSessionCommand(Guid ClassroomId, Guid LessonId)
    : IRequest<Result<CreateSessionDto>>;

public record CreateSessionDto(Guid SessionId, SessionStateEnum SessionStateEnum);

public record ProcessLessonRequest(
    Guid LessonId,
    string FileUrl,
    string GradeLevelEnum,
    string CallbackUrl
);

public class CreateSessionCommandValidator : AbstractValidator<CreateSessionCommand>
{
    public CreateSessionCommandValidator()
    {
        RuleFor(s => s.ClassroomId).NotEmpty();
        RuleFor(s => s.LessonId).NotEmpty();
    }
}

public class CreateSessionHandler(
    ApplicationDbContext context,
    IHttpClientFactory httpClient,
    IConfiguration configuration
) : IRequestHandler<CreateSessionCommand, Result<CreateSessionDto>>
{
    public async Task<Result<CreateSessionDto>> Handle(
        CreateSessionCommand request,
        CancellationToken cancellationToken
    )
    {
        var lesson = await context
            .Lessons.Include(l => l.Subject)
            .FirstOrDefaultAsync(l => l.Id == request.LessonId, cancellationToken);
        var classroom = await context.Classrooms.FirstOrDefaultAsync(
            c => c.Id == request.ClassroomId,
            cancellationToken
        );

        if (lesson is null)
            return Result<CreateSessionDto>.NotFound("Lesson Not Found");
        if (classroom is null)
            return Result<CreateSessionDto>.NotFound("Classroom Not Found");
        if (lesson.Subject.GradeLevelEnum != classroom.GradeLevelEnum)
            return Result<CreateSessionDto>.Failure("The Lesson Is Not Permitted For This Class");

        var isThereSessionInClassroom = await context.Sessions.AnyAsync(
            s =>
                s.ClassroomId == request.ClassroomId
                && s.SessionStateEnum != SessionStateEnum.Completed,
            cancellationToken
        );

        if (isThereSessionInClassroom)
            return Result<CreateSessionDto>.Failure("There Is Already A Session In This Classroom");

        Session? session = null;

        switch (lesson.LessonStatusEnum)
        {
            case LessonStatusEnum.Ready:
            {
                session = new Session
                {
                    CurrentChunkOrder = 0,
                    ClassroomId = classroom.Id,
                    LessonId = lesson.Id,
                    SessionStateEnum = SessionStateEnum.Ready,
                };
                context.Sessions.Add(session);
                break;
            }
            case LessonStatusEnum.Uploaded:
            {
                lesson.LessonStatusEnum = LessonStatusEnum.Processing;
                session = new Session
                {
                    CurrentChunkOrder = 0,
                    ClassroomId = classroom.Id,
                    LessonId = lesson.Id,
                    SessionStateEnum = SessionStateEnum.Preparing,
                };
                context.Sessions.Add(session);
                break;
            }
            case LessonStatusEnum.Processing:
            {
                return Result<CreateSessionDto>.Failure("There Is A Session Currently Preparing");
            }
            case LessonStatusEnum.Failed:
            {
                return Result<CreateSessionDto>.Failure(
                    "An Error Occurred While Creating The Session"
                );
            }
        }

        await context.SaveChangesAsync(cancellationToken);

        if (session is null)
            return Result<CreateSessionDto>.Failure("An Error Occurred While Creating The Session");

        if (session.SessionStateEnum == SessionStateEnum.Preparing)
        {
            try
            {
                var client = httpClient.CreateClient();
                client.BaseAddress = new Uri(
                    configuration["FastApiUrl"] ?? "http://localhost:8000"
                );
                client.Timeout = TimeSpan.FromSeconds(10);

                var callbackUrl =
                    $"{configuration["ServerUrl"] ?? "http://localhost:5019"}/api/lessons/{lesson.Id}/process-result";
                var processLessonRequest = new ProcessLessonRequest(
                    lesson.Id,
                    lesson.FileUrl,
                    classroom.GradeLevelEnum.ToString(),
                    callbackUrl
                );

                var response = await client.PostAsJsonAsync<ProcessLessonRequest>(
                    "/ai/process-lesson",
                    processLessonRequest,
                    cancellationToken
                );

                response.EnsureSuccessStatusCode();
            }
            catch
            {
                lesson.LessonStatusEnum = LessonStatusEnum.Uploaded;
                context.Sessions.Remove(session);
                await context.SaveChangesAsync(CancellationToken.None);
                return Result<CreateSessionDto>.Failure("There Is Problem While Creating Session");
            }
        }

        var result = new CreateSessionDto(session.Id, session.SessionStateEnum);

        return Result<CreateSessionDto>.Success(result, "Session Created Successfully");
    }
}

using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Interfaces;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Lessons;

public record DeleteLessonFromSubjectCommand(Guid LessonId) : IRequest<Result>;

public class DeleteLessonFromSubjectCommandValidator : AbstractValidator<DeleteLessonFromSubjectCommand>
{
    public DeleteLessonFromSubjectCommandValidator()
    {
        RuleFor(l => l.LessonId).NotEmpty();
    }
}

public class DeleteLessonFromSubjectHandler(ApplicationDbContext context, IFileStorageService fileStorageService)
    : IRequestHandler<DeleteLessonFromSubjectCommand, Result>
{
    public async Task<Result> Handle(DeleteLessonFromSubjectCommand request, CancellationToken cancellationToken)
    {
        var lesson = await context.Lessons.FirstOrDefaultAsync(l => l.Id == request.LessonId, cancellationToken);
        if (lesson is null) return Result.NotFound("There Is No Lesson To Delete");

        if (lesson.LessonStatusEnum == LessonStatusEnum.Processing)
            return Result.Failure("A Lesson That Is Being Processed Cannot Be Deleted");

        var isSessionRelatedToLessonExist = await context.Sessions
            .AnyAsync(s => s.LessonId == request.LessonId && s.SessionStateEnum != SessionStateEnum.Completed,
                cancellationToken);

        if (isSessionRelatedToLessonExist)
            return Result.Failure("A Lesson Cannot Be Deleted, A Session Related Not Done Yet");


        context.Lessons.Remove(lesson);

        await context.SaveChangesAsync(cancellationToken);

        fileStorageService.DeleteFile(lesson.FileUrl);

        return Result.Success("Lesson Deleted Successfully");
    }
}
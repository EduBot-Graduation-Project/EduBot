using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Entities;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Interfaces;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Lessons;

public record AddLessonToSubjectCommand(Guid SubjectId, IFormFile File)
    : IRequest<Result<AddLessonToSubjectResponseDto>>;

public record AddLessonToSubjectResponseDto(
    Guid Id,
    string Title,
    int OrderIndex,
    LessonStatusEnum LessonStatusEnum,
    string FileUrl);

public class AddLessonToSubjectCommandValidator : AbstractValidator<AddLessonToSubjectCommand>
{
    public AddLessonToSubjectCommandValidator()
    {
        RuleFor(l => l.SubjectId).NotEmpty();
        RuleFor(l => l.File).NotEmpty().Must(f => f is not null && f.Length > 0 && string.Equals(
            Path.GetExtension(f.FileName),
            ".pdf",
            StringComparison.OrdinalIgnoreCase
        ));
    }
}

public class AddLessonToSubjectHandler(ApplicationDbContext context, IFileStorageService fileStorageService)
    : IRequestHandler<AddLessonToSubjectCommand, Result<AddLessonToSubjectResponseDto>>
{
    public async Task<Result<AddLessonToSubjectResponseDto>> Handle(AddLessonToSubjectCommand request,
        CancellationToken cancellationToken)
    {
        var subject = await context.Subjects.FirstOrDefaultAsync(s => s.Id == request.SubjectId, cancellationToken);
        if (subject is null) return Result<AddLessonToSubjectResponseDto>.NotFound("Subject Not Found");

        var maxOrder = await context.Lessons.Where(l => l.SubjectId == subject.Id)
            .MaxAsync(l => (int?)l.OrderIndex, cancellationToken) ?? 0;

        string? fileUrl = null;

        try
        {
            fileUrl = await fileStorageService.SaveFileAsync(request.File, "lessons", cancellationToken);

            var lesson = new Lesson
            {
                Title = Path.GetFileNameWithoutExtension(request.File.FileName),
                LessonStatusEnum = LessonStatusEnum.Uploaded,
                OrderIndex = maxOrder + 1,
                FileUrl = fileUrl,
                SubjectId = subject.Id
            };

            context.Lessons.Add(lesson);

            await context.SaveChangesAsync(cancellationToken);

            var response = new AddLessonToSubjectResponseDto(lesson.Id, lesson.Title, lesson.OrderIndex,
                LessonStatusEnum.Uploaded, fileUrl);
            return Result<AddLessonToSubjectResponseDto>.Success(response, "Lesson Added Successfully");
        }
        catch
        {
            if (fileUrl is not null)
                fileStorageService.DeleteFile(fileUrl);
            return Result<AddLessonToSubjectResponseDto>.Failure("There Is Issue While Adding The Lesson");
        }
    }
}
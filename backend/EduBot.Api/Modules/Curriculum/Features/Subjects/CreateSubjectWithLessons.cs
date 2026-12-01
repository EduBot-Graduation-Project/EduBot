using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Entities;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Enums;
using EduBot.Api.Shared.Interfaces;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record CreateSubjectWithLessonsCommand(
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum,
    List<IFormFile> Files
) : IRequest<Result<CreateSubjectWithLessonsResponseDto>>;

public record CreateSubjectWithLessonsResponseDto(
    Guid Id,
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
);

public class CreateSubjectWithLessonsCommandValidator
    : AbstractValidator<CreateSubjectWithLessonsCommand>
{
    public CreateSubjectWithLessonsCommandValidator()
    {
        RuleFor(subject => subject.Name).NotEmpty();
        RuleFor(subject => subject.GradeLevelEnum).IsInEnum();
        RuleFor(subject => subject.TermEnum).IsInEnum();
        RuleFor(subject => subject.Files).NotEmpty();
        RuleForEach(subject => subject.Files)
            .Must(f =>
                f.Length > 0
                && string.Equals(
                    Path.GetExtension(f.FileName),
                    ".pdf",
                    StringComparison.OrdinalIgnoreCase
                )
            );
    }
}

public class CreateSubjectWithLessons(ApplicationDbContext context, IFileStorageService fileStorage)
    : IRequestHandler<CreateSubjectWithLessonsCommand, Result<CreateSubjectWithLessonsResponseDto>>
{
    public async Task<Result<CreateSubjectWithLessonsResponseDto>> Handle(
        CreateSubjectWithLessonsCommand request,
        CancellationToken cancellationToken
    )
    {
        List<string> uploadedPaths = [];
        var normalizedName = request.Name.Trim();

        var isSubjectExist = await context.Subjects.AnyAsync(
            s =>
                s.Name.ToLower() == normalizedName.ToLower()
                && s.GradeLevelEnum == request.GradeLevelEnum
                && s.TermEnum == request.TermEnum,
            cancellationToken
        );

        if (isSubjectExist)
        {
            return Result<CreateSubjectWithLessonsResponseDto>.Failure("Subject Is Already Exist");
        }

        var subject = new Subject
        {
            Name = normalizedName,
            Description = request.Description,
            GradeLevelEnum = request.GradeLevelEnum,
            TermEnum = request.TermEnum,
        };

        context.Subjects.Add(subject);

        try
        {
            for (int i = 0; i < request.Files.Count; i++)
            {
                var file = request.Files[i];
                var fileUrl = await fileStorage.SaveFileAsync(file, "lessons", cancellationToken);
                uploadedPaths.Add(fileUrl);

                var lesson = new Lesson
                {
                    Title = Path.GetFileNameWithoutExtension(file.FileName),
                    LessonStatusEnum = LessonStatusEnum.Uploaded,
                    OrderIndex = i + 1,
                    FileUrl = fileUrl,
                    SubjectId = subject.Id,
                };
                context.Lessons.Add(lesson);
            }

            await context.SaveChangesAsync(cancellationToken);

            var response = new CreateSubjectWithLessonsResponseDto(
                subject.Id,
                subject.Name,
                subject.Description,
                subject.GradeLevelEnum,
                subject.TermEnum
            );
            return Result<CreateSubjectWithLessonsResponseDto>.Success(
                response,
                "Subject With All Lessons Created Successfully"
            );
        }
        catch (Exception)
        {
            foreach (var fileUrl in uploadedPaths)
            {
                fileStorage.DeleteFile(fileUrl);
            }
            return Result<CreateSubjectWithLessonsResponseDto>.Failure(
                "There Is Error While Adding Files"
            );
        }
    }
}

using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Entities;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Interfaces;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Lessons;

public record AddLessonToSubjectCommand(Guid SubjectId, List<IFormFile> Files)
    : IRequest<Result<List<AddLessonToSubjectResponseDto>>>;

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
        RuleFor(l => l.Files)
            .NotEmpty()
            .WithMessage("At least one PDF file is required.");

        RuleForEach(l => l.Files)
            .Must(f => f is not null && f.Length > 0 && string.Equals(
                Path.GetExtension(f.FileName),
                ".pdf",
                StringComparison.OrdinalIgnoreCase
            ))
            .WithMessage("Only non-empty PDF files are allowed.");
    }
}

public class AddLessonToSubjectHandler(ApplicationDbContext context, IFileStorageService fileStorageService)
    : IRequestHandler<AddLessonToSubjectCommand, Result<List<AddLessonToSubjectResponseDto>>>
{
    public async Task<Result<List<AddLessonToSubjectResponseDto>>> Handle(
        AddLessonToSubjectCommand request,
        CancellationToken cancellationToken)
    {
        var subject = await context.Subjects.FirstOrDefaultAsync(s => s.Id == request.SubjectId, cancellationToken);
        if (subject is null)
            return Result<List<AddLessonToSubjectResponseDto>>.NotFound("Subject Not Found");

        var maxOrder = await context.Lessons
            .Where(l => l.SubjectId == subject.Id)
            .MaxAsync(l => (int?)l.OrderIndex, cancellationToken) ?? 0;

        var savedFileUrls = new List<string>();
        var createdLessons = new List<Lesson>();

        try
        {
            for (var i = 0; i < request.Files.Count; i++)
            {
                var file = request.Files[i];
                var fileUrl = await fileStorageService.SaveFileAsync(file, "lessons", cancellationToken);
                savedFileUrls.Add(fileUrl);

                var lesson = new Lesson
                {
                    Title = Path.GetFileNameWithoutExtension(file.FileName),
                    LessonStatusEnum = LessonStatusEnum.Uploaded,
                    OrderIndex = maxOrder + i + 1,
                    FileUrl = fileUrl,
                    SubjectId = subject.Id
                };

                createdLessons.Add(lesson);
            }

            context.Lessons.AddRange(createdLessons);
            await context.SaveChangesAsync(cancellationToken);

            var response = createdLessons
                .Select(l => new AddLessonToSubjectResponseDto(
                    l.Id,
                    l.Title,
                    l.OrderIndex,
                    l.LessonStatusEnum,
                    l.FileUrl))
                .ToList();

            var message = response.Count == 1
                ? "Lesson Added Successfully"
                : $"{response.Count} Lessons Added Successfully";

            return Result<List<AddLessonToSubjectResponseDto>>.Success(response, message);
        }
        catch
        {
            foreach (var url in savedFileUrls)
            {
                fileStorageService.DeleteFile(url);
            }

            return Result<List<AddLessonToSubjectResponseDto>>.Failure("There Is Issue While Adding The Lessons");
        }
    }
}
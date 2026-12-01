using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record SubjectLessonDto(
    Guid Id,
    string Title,
    int OrderIndex,
    LessonStatusEnum LessonStatusEnum,
    string FileUrl
);

public record SubjectWithLessonsDto(
    Guid Id,
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum,
    List<SubjectLessonDto> Lessons
);

public record GetSubjectQuery(Guid Id) : IRequest<Result<SubjectWithLessonsDto>>;

public class GetSubjectHandler(ApplicationDbContext context)
    : IRequestHandler<GetSubjectQuery, Result<SubjectWithLessonsDto>>
{
    public async Task<Result<SubjectWithLessonsDto>> Handle(
        GetSubjectQuery request,
        CancellationToken cancellationToken
    )
    {
        var subject = await context
            .Subjects.AsNoTracking()
            .Where(item => item.Id == request.Id)
            .Select(item => new SubjectWithLessonsDto(
                item.Id,
                item.Name,
                item.Description,
                item.GradeLevelEnum,
                item.TermEnum,
                item.Lessons.OrderBy(l => l.OrderIndex)
                    .Select(l => new SubjectLessonDto(
                        l.Id,
                        l.Title,
                        l.OrderIndex,
                        l.LessonStatusEnum,
                        l.FileUrl
                    ))
                    .ToList()
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (subject is null)
        {
            return Result<SubjectWithLessonsDto>.NotFound("Subject Not Found");
        }

        return Result<SubjectWithLessonsDto>.Success(subject, "Subject Retrieved Successfully");
    }
}

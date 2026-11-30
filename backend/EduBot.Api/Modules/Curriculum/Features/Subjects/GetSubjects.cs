using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record GetSubjectsQuery(
    GradeLevelEnum? GradeLevelEnum = null,
    TermEnum? TermEnum = null
) : IRequest<Result<List<SubjectDto>>>;

public record SubjectDto(
    Guid Id,
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
);

public class GetSubjectsHandler(ApplicationDbContext context)
    : IRequestHandler<GetSubjectsQuery, Result<List<SubjectDto>>>
{
    public async Task<Result<List<SubjectDto>>> Handle(
        GetSubjectsQuery request,
        CancellationToken cancellationToken
    )
    {
        var subjectsQuery = context.Subjects.AsNoTracking();

        if (request.GradeLevelEnum.HasValue)
        {
            subjectsQuery = subjectsQuery.Where(subject =>
                subject.GradeLevelEnum == request.GradeLevelEnum
            );
        }

        if (request.TermEnum.HasValue)
        {
            subjectsQuery = subjectsQuery.Where(subject => subject.TermEnum == request.TermEnum);
        }

        var subjects = await subjectsQuery
            .OrderBy(subject => subject.GradeLevelEnum)
            .ThenBy(subject => subject.TermEnum)
            .ThenBy(subject => subject.Name)
            .Select(subject => new SubjectDto(
                subject.Id,
                subject.Name,
                subject.Description,
                subject.GradeLevelEnum,
                subject.TermEnum
            ))
            .ToListAsync(cancellationToken);

        return Result<List<SubjectDto>>.Success(subjects, "Subjects Retrieved Successfully");
    }
}

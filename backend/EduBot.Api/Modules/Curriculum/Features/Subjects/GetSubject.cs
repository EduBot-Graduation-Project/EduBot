using EduBot.Api.Infrastructure;
using EduBot.Api.Shared.Contracts;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record GetSubjectQuery(Guid Id) : IRequest<Result<SubjectDto>>;

public class GetSubjectHandler(ApplicationDbContext context)
    : IRequestHandler<GetSubjectQuery, Result<SubjectDto>>
{
    public async Task<Result<SubjectDto>> Handle(
        GetSubjectQuery request,
        CancellationToken cancellationToken
    )
    {
        var subject = await context
            .Subjects.AsNoTracking()
            .Where(item => item.Id == request.Id)
            .Select(item => new SubjectDto(
                item.Id,
                item.Name,
                item.Description,
                item.GradeLevelEnum,
                item.TermEnum
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (subject is null)
        {
            return Result<SubjectDto>.NotFound("Subject Not Found");
        }

        return Result<SubjectDto>.Success(subject, "Subject Retrieved Successfully");
    }
}

using EduBot.Api.Infrastructure;
using EduBot.Api.Shared.Contracts;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record RemoveSubjectCommand(Guid Id) : IRequest<Result>;

public class RemoveSubjectHandler(ApplicationDbContext context)
    : IRequestHandler<RemoveSubjectCommand, Result>
{
    public async Task<Result> Handle(
        RemoveSubjectCommand request,
        CancellationToken cancellationToken
    )
    {
        var subject = await context.Subjects.FirstOrDefaultAsync(
            item => item.Id == request.Id,
            cancellationToken
        );

        if (subject is null)
        {
            return Result.NotFound("Subject Not Found");
        }

        var hasLessons = await context.Lessons.AnyAsync(
            lesson => lesson.SubjectId == request.Id,
            cancellationToken
        );

        if (hasLessons)
        {
            return Result.Failure("Cannot Delete Subject Because It Has Assigned Lessons");
        }

        context.Subjects.Remove(subject);
        await context.SaveChangesAsync(cancellationToken);

        return Result.Success("Subject Removed Successfully");
    }
}

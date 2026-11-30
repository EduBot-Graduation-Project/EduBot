using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record UpdateSubjectRequest(
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
);

public record UpdateSubjectCommand(
    Guid Id,
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
) : IRequest<Result<SubjectDto>>;

public class UpdateSubjectCommandValidator : AbstractValidator<UpdateSubjectCommand>
{
    public UpdateSubjectCommandValidator()
    {
        RuleFor(subject => subject.Id).NotEmpty();
        RuleFor(subject => subject.Name).NotEmpty();
        RuleFor(subject => subject.GradeLevelEnum).IsInEnum();
        RuleFor(subject => subject.TermEnum).IsInEnum();
    }
}

public class UpdateSubjectHandler(ApplicationDbContext context)
    : IRequestHandler<UpdateSubjectCommand, Result<SubjectDto>>
{
    public async Task<Result<SubjectDto>> Handle(
        UpdateSubjectCommand request,
        CancellationToken cancellationToken
    )
    {
        var subject = await context.Subjects.FirstOrDefaultAsync(
            item => item.Id == request.Id,
            cancellationToken
        );

        if (subject is null)
        {
            return Result<SubjectDto>.NotFound("Subject Not Found");
        }

        var name = request.Name.Trim();
        var subjectExists = await context.Subjects.AnyAsync(
            item =>
                item.GradeLevelEnum == request.GradeLevelEnum
                && item.TermEnum == request.TermEnum
                && item.Name.ToLower() == name.ToLower()
                && item.Id != request.Id,
            cancellationToken
        );

        if (subjectExists)
        {
            return Result<SubjectDto>.Failure(
                "A Subject With This Name, Grade, And Term Already Exists"
            );
        }

        subject.Name = name;
        subject.Description = string.IsNullOrWhiteSpace(request.Description)
            ? null
            : request.Description.Trim();
        subject.GradeLevelEnum = request.GradeLevelEnum;
        subject.TermEnum = request.TermEnum;

        await context.SaveChangesAsync(cancellationToken);

        var response = new SubjectDto(
            subject.Id,
            subject.Name,
            subject.Description,
            subject.GradeLevelEnum,
            subject.TermEnum
        );

        return Result<SubjectDto>.Success(response, "Subject Updated Successfully");
    }
}

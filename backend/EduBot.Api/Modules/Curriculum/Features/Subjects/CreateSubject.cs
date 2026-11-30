using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Curriculum.Entities;
using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.Curriculum.Features.Subjects;

public record CreateSubjectCommand(
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
) : IRequest<Result<CreateSubjectResponseDto>>;

public record CreateSubjectResponseDto(
    Guid Id,
    string Name,
    string? Description,
    GradeLevelEnum GradeLevelEnum,
    TermEnum TermEnum
);

public class CreateSubjectCommandValidator : AbstractValidator<CreateSubjectCommand>
{
    public CreateSubjectCommandValidator()
    {
        RuleFor(subject => subject.Name).NotEmpty();
        RuleFor(subject => subject.GradeLevelEnum).IsInEnum();
        RuleFor(subject => subject.TermEnum).IsInEnum();
    }
}

public class CreateSubjectHandler(ApplicationDbContext context)
    : IRequestHandler<CreateSubjectCommand, Result<CreateSubjectResponseDto>>
{
    public async Task<Result<CreateSubjectResponseDto>> Handle(
        CreateSubjectCommand request,
        CancellationToken cancellationToken
    )
    {
        var name = request.Name.Trim();
        var subjectExists = await context.Subjects.AnyAsync(
            subject =>
                subject.GradeLevelEnum == request.GradeLevelEnum
                && subject.TermEnum == request.TermEnum
                && subject.Name.ToLower() == name.ToLower(),
            cancellationToken
        );

        if (subjectExists)
        {
            return Result<CreateSubjectResponseDto>.Failure(
                "A Subject With This Name, Grade, And Term Already Exists"
            );
        }

        var subject = new Subject
        {
            Name = name,
            Description = string.IsNullOrWhiteSpace(request.Description)
                ? null
                : request.Description.Trim(),
            GradeLevelEnum = request.GradeLevelEnum,
            TermEnum = request.TermEnum,
        };

        context.Subjects.Add(subject);
        await context.SaveChangesAsync(cancellationToken);

        var response = new CreateSubjectResponseDto(
            subject.Id,
            subject.Name,
            subject.Description,
            subject.GradeLevelEnum,
            subject.TermEnum
        );

        return Result<CreateSubjectResponseDto>.Success(
            response,
            "Subject Created Successfully"
        );
    }
}

using EduBot.Api.Infrastructure;
using EduBot.Api.Modules.Identity.Entities;
using EduBot.Api.Modules.School.Entities;
using EduBot.Api.Modules.School.Utils;
using EduBot.Api.Shared.Contracts;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EduBot.Api.Modules.School.Features.Students;

public record CreateStudentCommand(string Name, Guid ClassroomId)
    : IRequest<Result<CreateStudentResponseDto>>;

public record CreateStudentResponseDto(Guid Id, string Name, string StudentCode);

public class CreateStudentCommandValidator : AbstractValidator<CreateStudentCommand>
{
    public CreateStudentCommandValidator()
    {
        RuleFor(s => s.Name).NotEmpty();
        RuleFor(s => s.ClassroomId).NotEmpty();
    }
}

public class CreateStudentHandler(
    ApplicationDbContext context,
    UserManager<ApplicationUser> userManager
) : IRequestHandler<CreateStudentCommand, Result<CreateStudentResponseDto>>
{
    public async Task<Result<CreateStudentResponseDto>> Handle(
        CreateStudentCommand request,
        CancellationToken cancellationToken
    )
    {
        var isClassroomExist = await context.Classrooms.AnyAsync(
            c => c.Id == request.ClassroomId,
            cancellationToken
        );
        if (!isClassroomExist)
            return Result<CreateStudentResponseDto>.Failure("The Classroom Not Exist");

        await using var transaction = await context.Database.BeginTransactionAsync(
            cancellationToken
        );

        string randomStudentCode;
        bool isStudentExist;

        do
        {
            randomStudentCode = RandomStudentCode.Generate();
            isStudentExist = await context.Students.AnyAsync(
                s => s.StudentCode == randomStudentCode,
                cancellationToken
            );
        } while (isStudentExist);

        var user = new ApplicationUser
        {
            UserName = randomStudentCode,
            Email = $"{randomStudentCode}@edubot.com",
            EmailConfirmed = true,
        };

        var userResult = await userManager.CreateAsync(
            user,
            $"@{randomStudentCode.Replace('s', 'S')}"
        );

        if (!userResult.Succeeded)
        {
            var errors = string.Join(", ", userResult.Errors.Select(e => e.Description));
            return Result<CreateStudentResponseDto>.Failure(errors);
        }
        var roleResult = await userManager.AddToRoleAsync(user, "Student");
        if (!roleResult.Succeeded)
        {
            var errors = string.Join(", ", roleResult.Errors.Select(e => e.Description));
            return Result<CreateStudentResponseDto>.Failure(errors);
        }

        var student = new Student
        {
            Name = request.Name.Trim(),
            StudentCode = randomStudentCode,
            ClassroomId = request.ClassroomId,
            UserId = user.Id,
        };

        context.Students.Add(student);
        await context.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        var response = new CreateStudentResponseDto(student.Id, student.Name, student.StudentCode);

        return Result<CreateStudentResponseDto>.Success(response, "Student Added Successfully");
    }
}

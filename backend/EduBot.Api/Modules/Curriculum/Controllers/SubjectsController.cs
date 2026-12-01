using EduBot.Api.Modules.Curriculum.Features.Subjects;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Controllers;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EduBot.Api.Modules.Curriculum.Controllers;

[Route("api/subjects")]
[Authorize(Roles = "Admin")]
public class SubjectsController(ISender sender) : BaseApiController
{
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CreateSubjectResponseDto>>> CreateSubjectAsync(
        CreateSubjectCommand command,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(command, cancellationToken);
        return HandleResult(result);
    }

    [HttpPost("with-lessons")]
    public async Task<
        ActionResult<ApiResponse<CreateSubjectWithLessonsResponseDto>>
    > CreateSubjectWithLessonsAsync(
        [FromForm] CreateSubjectWithLessonsCommand command,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(command, cancellationToken);
        return HandleResult(result);
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<SubjectDto>>>> GetSubjectsAsync(
        [FromQuery] GetSubjectsQuery query,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(query, cancellationToken);
        return HandleResult(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SubjectWithLessonsDto>>> GetSubjectAsync(
        [FromRoute] Guid id,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new GetSubjectQuery(id), cancellationToken);
        return HandleResult(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SubjectDto>>> UpdateSubjectAsync(
        [FromRoute] Guid id,
        [FromBody] UpdateSubjectRequest request,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(
            new UpdateSubjectCommand(
                id,
                request.Name,
                request.Description,
                request.GradeLevelEnum,
                request.TermEnum
            ),
            cancellationToken
        );
        return HandleResult(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse>> RemoveSubjectAsync(
        [FromRoute] Guid id,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new RemoveSubjectCommand(id), cancellationToken);
        return HandleResult(result);
    }
}

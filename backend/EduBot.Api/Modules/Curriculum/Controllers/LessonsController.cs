using EduBot.Api.Modules.Curriculum.Features.Lessons;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Controllers;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EduBot.Api.Modules.Curriculum.Controllers;

[Authorize]
[Route("api/lessons")]
public class LessonsController(ISender sender) : BaseApiController
{
    [HttpPost("{id:guid}/process-result")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse>> ProcessLessonAsync([FromRoute] Guid id,
        [FromBody] ApiResponse<ProcessLessonResultData> request,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new ProcessLessonResultCommand(id, request), cancellationToken);
        return HandleResult(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<List<AddLessonToSubjectResponseDto>>>> AddLessonAsync(
        [FromForm] AddLessonToSubjectCommand command,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(command, cancellationToken);
        return HandleResult(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse>> DeleteLessonAsync(
        [FromRoute] Guid id,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new DeleteLessonFromSubjectCommand(id), cancellationToken);
        return HandleResult(result);
    }
}
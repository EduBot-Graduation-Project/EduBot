using EduBot.Api.Modules.Sessions.Features;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Controllers;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EduBot.Api.Modules.Sessions.Controllers;

[Route("api/sessions")]
[Authorize(Roles = "Operator")]
public class SessionController(ISender sender) : BaseApiController
{
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CreateSessionDto>>> CreateSessionAsync(
        [FromBody] CreateSessionCommand command,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(command, cancellationToken);

        return HandleResult(result);
    }

    [HttpPost("{id:guid}/start")]
    public async Task<ActionResult<ApiResponse<ActiveSessionDto>>> StartSessionAsync(
        Guid id,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new StartSessionCommand(id), cancellationToken);

        return HandleResult(result);
    }

    [HttpGet("active")]
    public async Task<ActionResult<ApiResponse<List<ActiveSessionDto>>>> GetActiveSessions(
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new GetActiveSessionsQuery(), cancellationToken);
        return HandleResult(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ActiveSessionDto>>> GetSession(
        Guid id,
        CancellationToken cancellationToken
    )
    {
        var result = await sender.Send(new GetSessionQuery(id), cancellationToken);
        return HandleResult(result);
    }
}

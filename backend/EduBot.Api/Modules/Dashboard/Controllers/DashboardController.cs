using EduBot.Api.Modules.Dashboard.Features;
using EduBot.Api.Shared.Contracts;
using EduBot.Api.Shared.Controllers;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace EduBot.Api.Modules.Dashboard.Controllers
{
    [Route("api/dashboard")]
    [ApiController]
    public class DashboardController(ISender sender) : BaseApiController
    {
        [HttpGet("overview")]
        public async Task<ActionResult<ApiResponse<DashboardOverviewDto>>>
 GetDashboardOverview(CancellationToken cancellationToken)
        {
            var result = await sender.Send(new GetDashboardOverviewQuery(),cancellationToken);
            return HandleResult(result);
        }

    }
}

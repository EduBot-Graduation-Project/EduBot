using Microsoft.AspNetCore.SignalR;

namespace EduBot.Api.Modules.Sessions.Hubs;

public class SessionHub : Hub
{
    public async Task JoinActiveSessions()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "active-sessions");
    }
}

using EduBot.Api.Modules.Sessions.Features;
using MediatR;
using Microsoft.AspNetCore.SignalR;

namespace EduBot.Api.Modules.Sessions.Hubs;

public class ClassroomHub(ISender sender) : Hub
{
    public async Task JoinClassroom(Guid classroomId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"classroom-{classroomId}");
    }

    public async Task AudioFinished(Guid sessionId)
    {
        await sender.Send(new HandleAudioFinishedCommand(sessionId));
    }
}

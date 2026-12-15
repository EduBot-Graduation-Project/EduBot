using EduBot.Api.Modules.Sessions.Hubs;
using MediatR;
using Microsoft.AspNetCore.SignalR;

namespace EduBot.Api.Modules.Sessions.Events;

public record SessionEndedEvent(Guid ClassroomId, Guid SessionId) : INotification;

public class SessionEndedEventHandler(IHubContext<ClassroomHub> hub) : INotificationHandler<SessionEndedEvent>
{
    public async Task Handle(SessionEndedEvent notification, CancellationToken cancellationToken)
    {
        await hub.Clients.Group($"classroom-{notification.ClassroomId}")
            .SendAsync("SessionEnded", notification.SessionId, cancellationToken);
    }
}
using System;
using EduBot.Api.Modules.Sessions.Features;
using EduBot.Api.Modules.Sessions.Hubs;
using MediatR;
using Microsoft.AspNetCore.SignalR;

namespace EduBot.Api.Modules.Sessions.Events;

public record SessionUpdatedEvent(ActiveSessionDto session) : INotification;

public class SessionUpdatedEventHandler(IHubContext<SessionHub> hub)
    : INotificationHandler<SessionUpdatedEvent>
{
    public async Task Handle(SessionUpdatedEvent notification, CancellationToken cancellationToken)
    {
        await hub
            .Clients.Group("active-sessions")
            .SendAsync("SessionUpdated", notification.session, cancellationToken);
    }
}

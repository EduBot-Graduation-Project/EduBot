using EduBot.Api.Modules.Curriculum.Enums;
using EduBot.Api.Modules.Sessions.Hubs;
using MediatR;
using Microsoft.AspNetCore.SignalR;

namespace EduBot.Api.Modules.Sessions.Events;

public record ClassroomChunkDto(
    string BoardText,
    string AudioUrl,
    string ImageUrl,
    ChunkTypeEnum ChunkTypeEnum,
    EmotionTypeEnum EmotionTypeEnum,
    Guid SessionId,
    int PageNumber,
    string? PageTitle
);

public record DeliverChunkEvent(Guid ClassroomId, ClassroomChunkDto ClassroomChunk) : INotification;

public class DeliverChunkEventHandler(IHubContext<ClassroomHub> hub)
    : INotificationHandler<DeliverChunkEvent>
{
    public async Task Handle(DeliverChunkEvent notification, CancellationToken cancellationToken)
    {
        await hub
            .Clients.Group($"classroom-{notification.ClassroomId}")
            .SendAsync("DeliverChunk", notification.ClassroomChunk, cancellationToken);
    }
}

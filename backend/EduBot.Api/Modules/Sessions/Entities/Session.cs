using EduBot.Api.Modules.Sessions.Enums;
using EduBot.Api.Shared.Entities;

namespace EduBot.Api.Modules.Sessions.Entities;

public class Session:BaseEntity
{
    public int CurrentChunkOrder { get; set; } = 1;
    public SessionStateEnum SessionStateEnum { get; set; } = SessionStateEnum.Ready;

    public DateTimeOffset CompletedAt { get; set; }

    // Relation With Lesson
    public Guid LessonId { get; set; }

    // Relation With Classroom
    public Guid ClassroomId { get; set; }
}

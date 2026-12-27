using EduBot.Api.Shared.Entities;

namespace EduBot.Api.Modules.Curriculum.Entities;

public class LessonPage:BaseEntity
{
    public int PageNumber { get; set; }
    public string? Title { get; set; }

    // Relation With Lesson
    public Guid LessonId { get; set; }
    public Lesson Lesson { get; set; } = null!;

    // Relation With LessonChunks
    public ICollection<LessonChunk> LessonChunks { get; set; } = [];
}

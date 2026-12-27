using EduBot.Api.Modules.Identity.Entities;
using EduBot.Api.Shared.Entities;

namespace EduBot.Api.Modules.School.Entities;

public class Student:BaseEntity
{
    public required string Name { get; set; }
    public required string StudentCode { get; set; }

    // Relation
    public Guid ClassroomId { get; set; }
    public Classroom Classroom { get; set; } = null!;

    public Guid UserId { get; set; }
    public ApplicationUser User { get; set; } = null!;
}

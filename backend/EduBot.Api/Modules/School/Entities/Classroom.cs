using EduBot.Api.Shared.Entities;
using EduBot.Api.Shared.Enums;

namespace EduBot.Api.Modules.School.Entities;

public class Classroom:BaseEntity
{
    public required string Name { get; set; }
    public GradeLevelEnum GradeLevelEnum { get; set; }
    public ICollection<Student> Students { get; set; } = [];

    // There Is Realtion Between Classroom and Session But Not Made Navigation Because Different Modules!
}

using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EduBot.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAudioUrlToLessonChunks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AudioUrl",
                table: "LessonChunks",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AudioUrl",
                table: "LessonChunks");
        }
    }
}

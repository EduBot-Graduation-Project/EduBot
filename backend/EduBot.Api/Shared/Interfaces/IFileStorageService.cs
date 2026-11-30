namespace EduBot.Api.Shared.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveFileAsync(
        IFormFile file,
        string folderName,
        CancellationToken cancellationToken
    );

    void DeleteFile(string fileUrl);
}

using EduBot.Api.Shared.Interfaces;

namespace EduBot.Api.Shared.Services;

public class FileStorageService(IConfiguration configuration) : IFileStorageService
{
    private readonly string _rootPath =
        configuration["Storage:RootPath"] ?? "/home/pi/edubot-storage";

    public async Task<string> SaveFileAsync(
        IFormFile file,
        string folderName,
        CancellationToken cancellationToken
    )
    {
        var folderPath = Path.Combine(_rootPath, folderName);
        var fileName = $"{Guid.CreateVersion7()}{Path.GetExtension(file.FileName)}";

        Directory.CreateDirectory(folderPath);
        
        var fullFilePath = Path.Combine(folderPath, fileName);

        await using var stream = new FileStream(fullFilePath, FileMode.Create);
        await file.CopyToAsync(stream, cancellationToken);

        return $"{folderName}/{fileName}";
    }

    public void DeleteFile(string fileUrl)
    {
        var isFileUrlEmpty = string.IsNullOrWhiteSpace(fileUrl);
        if (isFileUrlEmpty)
            return;

        var fullPath = Path.Combine(_rootPath, fileUrl.TrimStart('/'));

        var isFileExist = File.Exists(fullPath);

        if (isFileExist)
        {
            File.Delete(fullPath);
        }
    }
}

namespace CrowdGuard.Api.DTOs.Chat;

public class ChatRequestDto
{
    public string Message { get; set; } = default!;
    public string? ContextJson { get; set; }
}
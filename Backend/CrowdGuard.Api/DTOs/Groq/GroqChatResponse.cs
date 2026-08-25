using System.Text.Json.Serialization;

namespace CrowdGuard.Api.DTOs.Groq;

public class GroqChatResponse
{
    [JsonPropertyName("choices")]
    public List<GroqChoice> Choices { get; set; } = new();
}

public class GroqChoice
{
    [JsonPropertyName("message")]
    public GroqMessage Message { get; set; } = default!;
}
using System.Text.Json.Serialization;

namespace CrowdGuard.Api.DTOs.Groq;

public class GroqMessage
{
    [JsonPropertyName("role")]
    public string Role { get; set; } = default!;

    [JsonPropertyName("content")]
    public string Content { get; set; } = default!;
}
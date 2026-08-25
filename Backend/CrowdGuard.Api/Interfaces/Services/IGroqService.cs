using CrowdGuard.Api.DTOs.Crowd;

namespace CrowdGuard.Api.Interfaces.Services;

public interface IGroqService
{
    Task<string> GenerateRiskExplanationAsync(CrowdInputDto dto, string locationName);
    Task<string> GenerateChatResponseAsync(string userMessage, string? contextJson);
}
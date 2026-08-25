using System.Text;
using System.Text.Json;
using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.DTOs.Groq;
using CrowdGuard.Api.Interfaces.Services;

namespace CrowdGuard.Api.Services;

public class GroqService : IGroqService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly ILogger<GroqService> _logger;

    public GroqService(HttpClient http, IConfiguration config, ILogger<GroqService> logger)
    {
        _http = http;
        _config = config;
        _logger = logger;
    }

    public async Task<string> GenerateRiskExplanationAsync(CrowdInputDto dto, string locationName)
    {
        try
        {
            var prompt = BuildPrompt(dto, locationName);

            var request = new GroqChatRequest
            {
                Model = _config["Groq:Model"] ?? "llama-3.3-70b-versatile",
                Messages = new List<GroqMessage>
                {
                    new() { Role = "system", Content = "You are a public safety analyst. Given crowd sensor data, write ONE short, urgent, human-readable sentence (max 25 words) explaining the risk. No preamble, no markdown, just the sentence." },
                    new() { Role = "user", Content = prompt }
                },
                Temperature = 0.3,
                MaxTokens = 80
            };

            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var apiKey = _config["Groq:ApiKey"];
            _http.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

            var baseUrl = _config["Groq:BaseUrl"] ?? "https://api.groq.com/openai/v1/chat/completions";
            var response = await _http.PostAsync(baseUrl, content);

            if (!response.IsSuccessStatusCode)
            {
                var err = await response.Content.ReadAsStringAsync();
                _logger.LogError("Groq API error: {Error}", err);
                return FallbackExplanation(dto);
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var parsed = JsonSerializer.Deserialize<GroqChatResponse>(responseJson);

            var text = parsed?.Choices?.FirstOrDefault()?.Message?.Content?.Trim();
            return string.IsNullOrWhiteSpace(text) ? FallbackExplanation(dto) : text;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Groq call failed, using fallback explanation");
            return FallbackExplanation(dto);
        }
    }

    private string BuildPrompt(CrowdInputDto dto, string locationName)
    {
        return $@"Location: {locationName}
Crowd Count: {dto.CrowdCount}
Density: {dto.CrowdDensity}%
Surge Detected: {dto.SurgeDetected}
Abnormal Movement: {dto.MovementAnomaly}
Risk Score: {dto.RiskScore}%
Risk Level: {dto.RiskLevel}";
    }

    private string FallbackExplanation(CrowdInputDto dto)
    {
        var reasons = new List<string>();
        if (dto.CrowdDensity > 70) reasons.Add("high density");
        if (dto.SurgeDetected) reasons.Add("sudden surge");
        if (dto.MovementAnomaly) reasons.Add("abnormal movement");
        return reasons.Count > 0
            ? $"{dto.RiskLevel} risk due to {string.Join(", ", reasons)}."
            : $"{dto.RiskLevel} risk detected based on current crowd metrics.";
    }
}
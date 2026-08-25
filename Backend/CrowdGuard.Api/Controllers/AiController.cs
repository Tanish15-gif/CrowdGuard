using CrowdGuard.Api.DTOs.Chat;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/ai")]
public class AiController : ControllerBase
{
    private readonly IGroqService _groqService;
    public AiController(IGroqService groqService) => _groqService = groqService;

    [HttpPost("chat")]
    public async Task<IActionResult> Chat([FromBody] ChatRequestDto dto)
    {
        var reply = await _groqService.GenerateChatResponseAsync(dto.Message, dto.ContextJson);
        return Ok(new { reply });
    }
}
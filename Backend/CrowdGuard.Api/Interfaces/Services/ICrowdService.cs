using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Services;

public interface ICrowdService
{
    Task<CrowdReadingResponseDto> ProcessReadingAsync(CrowdInputDto dto);
}
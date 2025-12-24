using System;
using System.Security.Claims;
using System.Threading.Tasks;
using EmotionDiary.API.Features.Entries.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmotionDiary.API.Features.Entries
{
    [ApiController]
    [Route("api/entries")]
    [Authorize]
    public class EntriesController : ControllerBase
    {
        private readonly IEntryService _entryService;

        public EntriesController(IEntryService entryService)
        {
            _entryService = entryService;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
            if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int userId))
            {
                return userId;
            }
            throw new UnauthorizedAccessException("Invalid user token.");
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrUpdateEntry([FromBody] CreateEntryRequest request)
        {
            var userId = GetCurrentUserId();
            var result = await _entryService.CreateOrUpdateEntryAsync(userId, request);
            return Ok(result);
        }

        [HttpGet]
        public async Task<IActionResult> GetEntryByDate([FromQuery] DateTime date)
        {
            var userId = GetCurrentUserId();
            var result = await _entryService.GetEntryByDateAsync(userId, date);
            if (result == null)
            {
                return NotFound();
            }
            return Ok(result);
        }

        [HttpGet("recent")]
        public async Task<IActionResult> GetRecentEntries([FromQuery] int days = 7)
        {
            var userId = GetCurrentUserId();
            var result = await _entryService.GetRecentEntriesAsync(userId, days);
            return Ok(result);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEntry(int id, [FromBody] UpdateEntryRequest request)
        {
            var userId = GetCurrentUserId();
            var result = await _entryService.UpdateEntryAsync(userId, id, request);
            if (result == null)
            {
                return NotFound();
            }
            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEntry(int id)
        {
            var userId = GetCurrentUserId();
            var success = await _entryService.DeleteEntryAsync(userId, id);
            if (!success)
            {
                return NotFound();
            }
            return NoContent();
        }
    }
}

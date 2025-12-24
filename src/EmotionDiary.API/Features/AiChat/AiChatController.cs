using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace EmotionDiary.API.Features.AiChat
{
    [ApiController]
    [Route("api/[controller]")]
    public class AiChatController : ControllerBase
    {
        private readonly IAiChatService _service;

        public AiChatController(IAiChatService service)
        {
            _service = service;
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] AiChatRequest request)
        {
            var result = await _service.GenerateReplyAsync(request);
            return Ok(result);
        }
    }
}

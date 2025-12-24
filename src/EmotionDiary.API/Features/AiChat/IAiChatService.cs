using System.Threading.Tasks;

namespace EmotionDiary.API.Features.AiChat
{
    public interface IAiChatService
    {
        Task<AiChatResponse> GenerateReplyAsync(AiChatRequest request);
    }
}

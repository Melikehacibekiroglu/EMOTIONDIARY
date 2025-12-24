using System.Collections.Generic;

namespace EmotionDiary.API.Features.AiChat
{
    public class AiChatRequest
    {
        public string Message { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string SelectedEmoji { get; set; } = string.Empty;
        public int EmojiScore { get; set; }
        public List<AiChatMessage> History { get; set; } = new();
    }
}

namespace EmotionDiary.API.Features.AiChat
{
    public class AiChatResponse
    {
        public string Reply { get; set; } = string.Empty;
        public string Sentiment { get; set; } = "neutral";
        public double Score { get; set; }
    }
}

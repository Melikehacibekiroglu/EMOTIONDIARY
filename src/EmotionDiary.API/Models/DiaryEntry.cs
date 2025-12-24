namespace EmotionDiary.API.Models;

public class DiaryEntry
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string SelectedEmoji { get; set; } = string.Empty;
    public int EmojiScore { get; set; }
    public string AiReply { get; set; } = string.Empty;
    public string Sentiment { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

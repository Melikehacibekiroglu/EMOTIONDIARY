namespace EmotionDiary.API.Features.Auth.Me
{
    public class MeResponse
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? FullName { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

namespace EmotionDiary.API.Features.Auth.Register
{
    public class RegisterResponse
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? FullName { get; set; }
        public DateTime CreatedAt { get; set; }
        public string Token { get; set; } = string.Empty;
    }
}

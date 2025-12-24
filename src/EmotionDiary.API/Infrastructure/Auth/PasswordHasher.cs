using EmotionDiary.API.Models;
using Microsoft.AspNetCore.Identity;

namespace EmotionDiary.API.Infrastructure.Auth
{
    public class PasswordHasher
    {
        private readonly IPasswordHasher<User> _hasher;

        public PasswordHasher()
        {
            _hasher = new PasswordHasher<User>();
        }

        public string HashPassword(User user, string password)
        {
            return _hasher.HashPassword(user, password);
        }

        public bool VerifyPassword(User user, string hashedPassword, string providedPassword)
        {
            var result = _hasher.VerifyHashedPassword(user, hashedPassword, providedPassword);
            return result != PasswordVerificationResult.Failed;
        }
    }
}

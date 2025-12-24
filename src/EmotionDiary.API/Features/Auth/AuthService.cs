using EmotionDiary.API.Models;
using EmotionDiary.API.Features.Auth.Login;
using EmotionDiary.API.Features.Auth.Register;
using EmotionDiary.API.Infrastructure.Auth;
using EmotionDiary.API.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotionDiary.API.Features.Auth
{
    public class AuthService
    {
        private readonly EmotionDiaryDbContext _context;
        private readonly PasswordHasher _passwordHasher;
        private readonly JwtTokenService _jwtTokenService;

        public AuthService(EmotionDiaryDbContext context, PasswordHasher passwordHasher, JwtTokenService jwtTokenService)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _jwtTokenService = jwtTokenService;
        }

        public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
        {
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                throw new Exception("User with this email already exists.");
            }

            var user = new User
            {
                Email = request.Email,
                FullName = request.FullName,
                CreatedAt = DateTime.UtcNow
            };

            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = _jwtTokenService.GenerateToken(user);

            return new RegisterResponse
            {
                Id = user.Id,
                Email = user.Email,
                FullName = user.FullName,
                CreatedAt = user.CreatedAt,
                Token = token
            };
        }

        public async Task<LoginResponse> LoginAsync(LoginRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null)
            {
                throw new Exception("Invalid email or password.");
            }

            if (!_passwordHasher.VerifyPassword(user, user.PasswordHash, request.Password))
            {
                throw new Exception("Invalid email or password.");
            }

            var token = _jwtTokenService.GenerateToken(user);

            return new LoginResponse
            {
                Id = user.Id,
                Email = user.Email,
                FullName = user.FullName,
                Token = token
            };
        }
    }
}

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using EmotionDiary.API.Models;
using EmotionDiary.API.Features.Entries.DTOs;
using EmotionDiary.API.Features.AiChat;
using EmotionDiary.API.Data;
using Microsoft.EntityFrameworkCore;

namespace EmotionDiary.API.Features.Entries
{
    public class EntryService : IEntryService
    {
        private readonly EmotionDiaryDbContext _context;
        private readonly IAiChatService _aiChatService;

        public EntryService(EmotionDiaryDbContext context, IAiChatService aiChatService)
        {
            _context = context;
            _aiChatService = aiChatService;
        }

        public async Task<EntryResponse> CreateOrUpdateEntryAsync(int userId, CreateEntryRequest request)
        {
            // Note: Since DiaryEntry uses Message and EmojiScore, we map standard fields.
            // Tags are not supported in the new DiaryEntry model provided.
            
            var newEntry = new DiaryEntry
            {
                UserId = userId.ToString(),
                CreatedAt = request.EntryDate, // Process as local date to avoid timezone shift
                EmojiScore = request.Mood,
                Title = request.Title ?? "",
                Message = request.Note ?? "",
                SelectedEmoji = "", // Not provided in current DTO
                AiReply = "",
                Sentiment = ""
            };

            _context.DiaryEntries.Add(newEntry);
            await _context.SaveChangesAsync();

            return MapToResponse(newEntry);
        }

        public async Task<EntryResponse?> GetEntryByDateAsync(int userId, DateTime date)
        {
            var userIdStr = userId.ToString();
            
            // EF Core query to find entry by date range (ignoring time)
            var dayStart = date.Date;
            var dayEnd = dayStart.AddDays(1);

            var dbEntry = await _context.DiaryEntries
                .Where(e => e.UserId == userIdStr && e.CreatedAt >= dayStart && e.CreatedAt < dayEnd)
                .OrderByDescending(e => e.CreatedAt)
                .FirstOrDefaultAsync();

            return dbEntry == null ? null : MapToResponse(dbEntry);
        }

        public async Task<List<EntryResponse>> GetRecentEntriesAsync(int userId, int days)
        {
            var userIdStr = userId.ToString();
            var startDate = DateTime.UtcNow.Date.AddDays(-days);

            var entries = await _context.DiaryEntries
                .Where(e => e.UserId == userIdStr && e.CreatedAt >= startDate)
                .OrderByDescending(e => e.Id)
                .ToListAsync();

            return entries.Select(MapToResponse).ToList();
        }

        public async Task<EntryResponse?> UpdateEntryAsync(int userId, int entryId, UpdateEntryRequest request)
        {
            var userIdStr = userId.ToString();
            var entry = await _context.DiaryEntries
                .FirstOrDefaultAsync(e => e.UserId == userIdStr && e.Id == entryId);

            if (entry == null)
                return null;

            entry.EmojiScore = request.Mood;
            entry.Title = request.Title ?? "";
            entry.Message = request.Note ?? "";
            // Tags ignored as per new model
            // entry.UpdatedAt logic removed as not in new model?
            // User model had UpdatedAt, DiaryEntry definition provided does not have UpdatedAt.
            // We'll leave it as is.

            await _context.SaveChangesAsync();
            return MapToResponse(entry);
        }

        public async Task<bool> DeleteEntryAsync(int userId, int entryId)
        {
            var userIdStr = userId.ToString();
            var entry = await _context.DiaryEntries
                .FirstOrDefaultAsync(e => e.UserId == userIdStr && e.Id == entryId);

            if (entry == null)
                return false;

            _context.DiaryEntries.Remove(entry);
            await _context.SaveChangesAsync();
            return true;
        }

        private static EntryResponse MapToResponse(DiaryEntry entry)
        {
            return new EntryResponse
            {
                Id = entry.Id,
                EntryDate = entry.CreatedAt,
                Mood = entry.EmojiScore,
                Title = entry.Title,
                Note = entry.Message,
                Tags = new List<string>(), // Not supported in new model
                CreatedAt = entry.CreatedAt,
                AiReply = entry.AiReply,
                Sentiment = entry.Sentiment,
                Score = entry.EmojiScore
            };
        }
    }
}

using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using EmotionDiary.API.Features.Entries.DTOs;

namespace EmotionDiary.API.Features.Entries
{
    public interface IEntryService
    {
        Task<EntryResponse> CreateOrUpdateEntryAsync(int userId, CreateEntryRequest request);
        Task<EntryResponse?> GetEntryByDateAsync(int userId, DateTime date);
        Task<List<EntryResponse>> GetRecentEntriesAsync(int userId, int days);
        Task<EntryResponse?> UpdateEntryAsync(int userId, int entryId, UpdateEntryRequest request);
        Task<bool> DeleteEntryAsync(int userId, int entryId);
    }
}

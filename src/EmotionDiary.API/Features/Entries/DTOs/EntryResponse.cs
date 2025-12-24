using System;
using System.Collections.Generic;

namespace EmotionDiary.API.Features.Entries.DTOs
{
    public class EntryResponse
    {
        public int Id { get; set; }
        public DateTime EntryDate { get; set; }
        public int Mood { get; set; }
        public string? Title { get; set; }
        public string? Note { get; set; }
        public List<string> Tags { get; set; } = new List<string>();
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string? AiReply { get; set; }
        public string? Sentiment { get; set; }
        public double? Score { get; set; }
    }
}

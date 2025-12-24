using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace EmotionDiary.API.Features.Entries.DTOs
{
    public class CreateEntryRequest
    {
        [Required]
        public DateTime EntryDate { get; set; }

        [Required]
        [Range(1, 20)]
        public int Mood { get; set; }

        public string? Title { get; set; }

        public string? Note { get; set; }

        public List<string> Tags { get; set; } = new List<string>();
    }
}

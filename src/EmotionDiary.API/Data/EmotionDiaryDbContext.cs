using Microsoft.EntityFrameworkCore;
using EmotionDiary.API.Models;

namespace EmotionDiary.API.Data;

public class EmotionDiaryDbContext : DbContext
{
    public EmotionDiaryDbContext(DbContextOptions<EmotionDiaryDbContext> options) : base(options) { }
    
    public DbSet<DiaryEntry> DiaryEntries { get; set; }
    public DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.FullName).HasMaxLength(255);
            entity.Property(e => e.CreatedAt).IsRequired();
        });

        modelBuilder.Entity<DiaryEntry>(entity =>
        {
            entity.HasKey(e => e.Id);
            // Additional config if needed
        });
    }
}

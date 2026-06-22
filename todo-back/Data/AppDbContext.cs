using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using TodoApp.Models;

namespace TodoApp.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<TaskItem> Tasks { get; set; }
    public DbSet<Category> Categories { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Unique index on Users.Login - prevents duplicate logins
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Login)
            .IsUnique();

        // Many-to-many: TaskItem <-> Category via the TaskCategories join table
        modelBuilder.Entity<TaskItem>()
            .HasMany(t => t.Categories)
            .WithMany(c => c.Tasks)
            .UsingEntity<Dictionary<string, object>>(
                "TaskCategories",
                j => j
                    .HasOne<Category>()
                    .WithMany()
                    .HasForeignKey("CategoryId")
                    .OnDelete(DeleteBehavior.Cascade),
                j => j
                    .HasOne<TaskItem>()
                    .WithMany()
                    .HasForeignKey("TaskId")
                    .OnDelete(DeleteBehavior.Cascade),
                j =>
                {
                    j.HasKey("TaskId", "CategoryId");
                    j.ToTable("TaskCategories");
                });

        // Performance indexes for pagination/search on Tasks
        modelBuilder.Entity<TaskItem>()
            .HasIndex(t => t.UserId)
            .HasDatabaseName("IX_Tasks_UserId");

        modelBuilder.Entity<TaskItem>()
            .HasIndex(t => new { t.UserId, t.Title })
            .HasDatabaseName("IX_Tasks_UserId_Title");
    }
}

using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using TodoApp.Data;
using TodoApp.Models;

namespace TodoApp.Repositories;

public class TaskRepository : ITaskRepository
{
    private readonly AppDbContext _context;

    public TaskRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TaskItem?> GetByIdAsync(int id)
    {
        return await _context.Tasks
            .Include(t => t.Categories)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task AddAsync(TaskItem task)
    {
        await _context.Tasks.AddAsync(task);
    }

    public Task UpdateAsync(TaskItem task)
    {
        _context.Tasks.Update(task);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(TaskItem task)
    {
        _context.Tasks.Remove(task);
        return Task.CompletedTask;
    }

    public async Task<bool> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync() > 0;
    }

    public async Task<(IEnumerable<TaskItem> Items, int TotalCount)> GetPagedAsync(
        int userId,
        string? search,
        bool? isDone,
        bool? isFavorite,
        int? categoryId,
        int page,
        int pageSize)
    {
        // Base filtering query WITHOUT Include - keeps CountAsync cheap and avoids
        // join-related row duplication when counting.
        var query = _context.Tasks.Where(t => t.UserId == userId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(t => t.Title.Contains(search));
        }

        if (isDone.HasValue)
        {
            query = query.Where(t => t.IsDone == isDone.Value);
        }

        if (isFavorite.HasValue)
        {
            query = query.Where(t => t.IsFavorite == isFavorite.Value);
        }

        if (categoryId.HasValue)
        {
            query = query.Where(t => t.Categories.Any(c => c.Id == categoryId.Value));
        }

        var totalCount = await query.CountAsync();

        // Include is added only for the final materialization of the page,
        // after filtering, ordering and paging are already applied.
        var items = await query
            .Include(t => t.Categories)
            .OrderBy(t => t.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }
}

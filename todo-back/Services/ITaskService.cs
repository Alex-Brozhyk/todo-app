using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApp.Models;

namespace TodoApp.Services;

public interface ITaskService
{
    Task<TaskItem?> GetTaskByIdAsync(int taskId, int userId);

    Task<(IEnumerable<TaskItem> Items, int TotalCount)> GetPagedTasksAsync(
        int userId,
        string? search,
        bool? isDone,
        bool? isFavorite,
        int? categoryId,
        int page,
        int pageSize);

    Task<TaskItem?> CreateTaskAsync(int userId, TaskItem task, List<int> categoryIds);
    Task<bool> UpdateTaskAsync(int userId, TaskItem task, List<int> categoryIds);
    Task<bool> DeleteTaskAsync(int taskId, int userId);
}

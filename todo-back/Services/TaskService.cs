using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApp.Models;
using TodoApp.Repositories;

namespace TodoApp.Services;

public class TaskService : ITaskService
{
    private readonly ITaskRepository _taskRepository;
    private readonly ICategoryRepository _categoryRepository;

    public TaskService(ITaskRepository taskRepository, ICategoryRepository categoryRepository)
    {
        _taskRepository = taskRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<TaskItem?> GetTaskByIdAsync(int taskId, int userId)
    {
        var task = await _taskRepository.GetByIdAsync(taskId);

        if (task == null || task.UserId != userId)
        {
            return null;
        }

        return task;
    }

    public async Task<(IEnumerable<TaskItem> Items, int TotalCount)> GetPagedTasksAsync(
        int userId,
        string? search,
        bool? isDone,
        bool? isFavorite,
        int? categoryId,
        int page,
        int pageSize)
    {
        return await _taskRepository.GetPagedAsync(userId, search, isDone, isFavorite, categoryId, page, pageSize);
    }

    public async Task<TaskItem?> CreateTaskAsync(int userId, TaskItem task, List<int> categoryIds)
    {
        task.UserId = userId;
        task.Categories.Clear();

        foreach (var categoryId in categoryIds)
        {
            var category = await _categoryRepository.GetByIdAsync(categoryId);
            if (category != null && category.UserId == userId)
            {
                task.Categories.Add(category);
            }
        }

        await _taskRepository.AddAsync(task);
        await _taskRepository.SaveChangesAsync();

        return task;
    }

    public async Task<bool> UpdateTaskAsync(int userId, TaskItem task, List<int> categoryIds)
    {
        // GetByIdAsync already eager-loads Categories via the repository's .Include()
        var existingTask = await _taskRepository.GetByIdAsync(task.Id);

        if (existingTask == null || existingTask.UserId != userId)
        {
            return false;
        }

        existingTask.Title = task.Title;
        existingTask.Description = task.Description;
        existingTask.IsDone = task.IsDone;
        existingTask.IsFavorite = task.IsFavorite;
        existingTask.DueDate = task.DueDate;

        existingTask.Categories.Clear();

        foreach (var categoryId in categoryIds)
        {
            var category = await _categoryRepository.GetByIdAsync(categoryId);
            if (category != null && category.UserId == userId)
            {
                existingTask.Categories.Add(category);
            }
        }

        await _taskRepository.UpdateAsync(existingTask);
        await _taskRepository.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteTaskAsync(int taskId, int userId)
    {
        var task = await _taskRepository.GetByIdAsync(taskId);

        if (task == null || task.UserId != userId)
        {
            return false;
        }

        await _taskRepository.DeleteAsync(task);
        await _taskRepository.SaveChangesAsync();

        return true;
    }
}

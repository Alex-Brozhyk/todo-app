using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TodoApp.DTOs;
using TodoApp.Models;
using TodoApp.Services;

namespace TodoApp.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<IActionResult> GetTasks(
        [FromQuery] string? search,
        [FromQuery] bool? isDone,
        [FromQuery] bool? isFavorite,
        [FromQuery] int? categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var userId = GetUserId();

        var result = await _taskService.GetPagedTasksAsync(userId, search, isDone, isFavorite, categoryId, page, pageSize);

        return Ok(new
        {
            items = result.Items,
            totalCount = result.TotalCount,
            page,
            pageSize
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetTaskById(int id)
    {
        var userId = GetUserId();
        var task = await _taskService.GetTaskByIdAsync(id, userId);

        if (task == null)
        {
            return NotFound();
        }

        return Ok(task);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask([FromBody] TaskUpsertDto dto)
    {
        var userId = GetUserId();

        var task = new TaskItem
        {
            Title = dto.Title,
            Description = dto.Description,
            DueDate = dto.DueDate,
            IsFavorite = dto.IsFavorite
        };

        var createdTask = await _taskService.CreateTaskAsync(userId, task, dto.CategoryIds);

        return Ok(createdTask);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] TaskUpsertDto dto)
    {
        var userId = GetUserId();

        // dto has no IsDone field, so the current value is preserved by
        // fetching the existing task first instead of resetting it to false.
        var existingTask = await _taskService.GetTaskByIdAsync(id, userId);
        if (existingTask == null)
        {
            return NotFound();
        }

        var task = new TaskItem
        {
            Id = id,
            Title = dto.Title,
            Description = dto.Description,
            DueDate = dto.DueDate,
            IsFavorite = dto.IsFavorite,
            IsDone = dto.IsDone
        };

        var success = await _taskService.UpdateTaskAsync(userId, task, dto.CategoryIds);

        if (!success)
        {
            return NotFound();
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var userId = GetUserId();
        var success = await _taskService.DeleteTaskAsync(id, userId);

        if (!success)
        {
            return NotFound();
        }

        return NoContent();
    }

    private int GetUserId()
    {
        return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    }
}

using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TodoApp.Models;
using TodoApp.Services;

namespace TodoApp.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoriesController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    // GET /api/categories
    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var userId = GetUserId();
        var categories = await _categoryService.GetUserCategoriesAsync(userId);
        return Ok(categories);
    }

    // POST /api/categories
    [HttpPost]
    public async Task<IActionResult> CreateCategory([FromBody] Category category)
    {
        var userId = GetUserId();
        var created = await _categoryService.CreateCategoryAsync(userId, category);
        return Ok(created);
    }

    // PUT /api/categories/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] Category category)
    {
        var userId  = GetUserId();
        var updated = await _categoryService.UpdateCategoryAsync(id, userId, category.Name, category.Color);

        if (updated == null)
        {
            return NotFound();
        }

        return Ok(updated);
    }

    // DELETE /api/categories/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var userId  = GetUserId();
        var success = await _categoryService.DeleteCategoryAsync(id, userId);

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

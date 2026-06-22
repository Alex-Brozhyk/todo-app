using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApp.Models;

namespace TodoApp.Services;

public interface ICategoryService
{
    Task<IEnumerable<Category>> GetUserCategoriesAsync(int userId);
    Task<Category> CreateCategoryAsync(int userId, Category category);
    Task<Category?> UpdateCategoryAsync(int categoryId, int userId, string name, string color);
    Task<bool> DeleteCategoryAsync(int categoryId, int userId);
}

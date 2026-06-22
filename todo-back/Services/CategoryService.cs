using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApp.Models;
using TodoApp.Repositories;

namespace TodoApp.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<IEnumerable<Category>> GetUserCategoriesAsync(int userId)
    {
        return await _categoryRepository.GetByUserIdAsync(userId);
    }

    public async Task<Category> CreateCategoryAsync(int userId, Category category)
    {
        category.UserId = userId;

        await _categoryRepository.AddAsync(category);
        await _categoryRepository.SaveChangesAsync();

        return category;
    }

    public async Task<Category?> UpdateCategoryAsync(int categoryId, int userId, string name, string color)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId);

        if (category == null || category.UserId != userId)
        {
            return null;
        }

        category.Name  = name;
        category.Color = color;

        // EF Core tracks the entity returned by GetByIdAsync,
        // so simply calling SaveChangesAsync persists the changes.
        await _categoryRepository.SaveChangesAsync();

        return category;
    }

    public async Task<bool> DeleteCategoryAsync(int categoryId, int userId)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId);

        if (category == null || category.UserId != userId)
        {
            return false;
        }

        await _categoryRepository.DeleteAsync(category);
        await _categoryRepository.SaveChangesAsync();

        return true;
    }
}

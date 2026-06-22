using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApp.Models;

namespace TodoApp.Repositories;

public interface ICategoryRepository
{
    Task<Category?> GetByIdAsync(int id);
    Task<IEnumerable<Category>> GetByUserIdAsync(int userId);
    Task AddAsync(Category category);
    Task DeleteAsync(Category category);
    Task<bool> SaveChangesAsync();
}
